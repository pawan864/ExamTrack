export interface GeminiModelCandidate {
  id: string
  thinkingConfig?: Record<string, unknown>
  timeoutMs: number
}

/**
 * Ordered by measured real-world latency & reliability on the Google Gemini API.
 * Keeping distinct model IDs spreads burst traffic across separate per-model rate limits
 * when 3-4+ users generate tests at the same time.
 */
export const FAST_GEMINI_MODELS: GeminiModelCandidate[] = [
  {
    id: 'gemini-3.1-flash-lite-preview',
    timeoutMs: 18_000,
  },
  {
    id: 'gemini-3.1-flash-lite',
    timeoutMs: 18_000,
  },
  {
    id: 'gemini-3.5-flash-lite',
    thinkingConfig: { thinkingLevel: 'minimal' },
    timeoutMs: 22_000,
  },
  {
    id: 'gemini-3-flash-preview',
    thinkingConfig: { thinkingLevel: 'minimal' },
    timeoutMs: 25_000,
  },
  {
    id: 'gemini-flash-lite-latest',
    timeoutMs: 25_000,
  },
]

const MAX_CONCURRENT_GEMINI_CALLS = 6
const STAGGER_MS = 120
const COOLDOWN_MS = 12_000

const modelCooldownUntil = new Map<string, number>()
let activeCalls = 0
let roundRobinCounter = 0
const waitQueue: Array<() => void> = []

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

async function acquireGeminiSlot(): Promise<() => void> {
  if (activeCalls >= MAX_CONCURRENT_GEMINI_CALLS) {
    await new Promise<void>((resolve) => waitQueue.push(resolve))
  }
  activeCalls += 1

  // Tiny stagger prevents simultaneous burst requests from colliding at the exact same ms
  const position = activeCalls
  if (position > 1) {
    await sleep((position - 1) * STAGGER_MS)
  }

  let released = false
  return () => {
    if (released) return
    released = true
    activeCalls = Math.max(0, activeCalls - 1)
    const next = waitQueue.shift()
    if (next) next()
  }
}

function getOrderedCandidates(): GeminiModelCandidate[] {
  const now = Date.now()
  // Rotate starting point slightly among the top 2 ultra-fast models under concurrent load
  const topRotate = roundRobinCounter++ % 2
  const base =
    topRotate === 1 && FAST_GEMINI_MODELS.length >= 2
      ? [FAST_GEMINI_MODELS[1], FAST_GEMINI_MODELS[0], ...FAST_GEMINI_MODELS.slice(2)]
      : [...FAST_GEMINI_MODELS]

  const ready = base.filter((m) => (modelCooldownUntil.get(m.id) || 0) <= now)
  const cooling = base.filter((m) => (modelCooldownUntil.get(m.id) || 0) > now)
  return [...ready, ...cooling]
}

function isRetryableStatus(status: number, message: string): boolean {
  return (
    status === 429 ||
    status === 500 ||
    status === 502 ||
    status === 503 ||
    status === 504 ||
    status === 404 ||
    /high demand|overloaded|quota|rate limit|resource_exhausted|temporarily unavailable|not found/i.test(
      message
    )
  )
}

export interface GeminiRequestOptions {
  parts: Array<Record<string, unknown>>
  temperature?: number
  responseMimeType?: string
  systemInstruction?: string
  maxTokens?: number
}

export interface GeminiCallResult {
  text: string
  modelUsed: string
}

/**
 * Executes a Gemini `generateContent` request with:
 * - process-level concurrency control + micro-staggering
 * - cross-model fallback across live fast Flash-Lite / Flash models
 * - cooldown tracking on rate-limited/overloaded models
 * - automatic retry with exponential backoff + jitter
 */
export async function generateWithGeminiFallback(
  apiKey: string,
  options: GeminiRequestOptions
): Promise<GeminiCallResult> {
  const release = await acquireGeminiSlot()

  try {
    const candidates = getOrderedCandidates()
    let lastErrorMessage = 'Gemini API request failed'
    const maxWaves = 2

    for (let wave = 0; wave < maxWaves; wave++) {
      if (wave > 0) {
        const backoffMs = 500 * wave + Math.floor(Math.random() * 450)
        await sleep(backoffMs)
      }

      for (const candidate of candidates) {
        const sendOnce = async (includeThinkingConfig: boolean) => {
          const generationConfig: Record<string, unknown> = {
            temperature: options.temperature ?? 0.2,
          }
          if (options.responseMimeType) {
            generationConfig.responseMimeType = options.responseMimeType
          }
          if (options.maxTokens) {
            generationConfig.maxOutputTokens = options.maxTokens
          }
          if (includeThinkingConfig && candidate.thinkingConfig) {
            generationConfig.thinkingConfig = candidate.thinkingConfig
          }

          const payload: Record<string, unknown> = {
            contents: [{ parts: options.parts }],
            generationConfig,
          }
          if (options.systemInstruction) {
            payload.systemInstruction = { parts: [{ text: options.systemInstruction }] }
          }

          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/${candidate.id}:generateContent?key=${apiKey}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(payload),
              signal: AbortSignal.timeout(candidate.timeoutMs),
            }
          )

          const data = await res.json().catch(() => ({}))
          return { res, data }
        }

        try {
          let { res, data } = await sendOnce(true)

          // If a model rejects thinkingConfig syntax, retry immediately without thinkingConfig
          if (
            !res.ok &&
            res.status === 400 &&
            candidate.thinkingConfig &&
            /thinking|budget|level/i.test(data?.error?.message || '')
          ) {
            const retried = await sendOnce(false)
            res = retried.res
            data = retried.data
          }

          if (res.ok) {
            const text = (data?.candidates?.[0]?.content?.parts || [])
              .map((p: any) => p?.text || '')
              .join('')
              .trim()

            if (text) {
              modelCooldownUntil.delete(candidate.id)
              return { text, modelUsed: candidate.id }
            }

            lastErrorMessage = `Model ${candidate.id} returned empty response`
            continue
          }

          const msg = data?.error?.message || `HTTP ${res.status} from ${candidate.id}`
          lastErrorMessage = msg

          if (res.status === 429 || res.status === 503) {
            const retryAfterSec = parseInt(res.headers.get('retry-after') || '', 10)
            const cooldown = Number.isFinite(retryAfterSec)
              ? Math.min(Math.max(retryAfterSec * 1000, 3000), 30_000)
              : COOLDOWN_MS
            modelCooldownUntil.set(candidate.id, Date.now() + cooldown)
          }

          if (!isRetryableStatus(res.status, msg)) {
            throw new Error(`Gemini API Error: ${msg}`)
          }
        } catch (err: any) {
          if (
            err?.name === 'TimeoutError' ||
            err?.name === 'AbortError' ||
            /timeout|aborted|network|fetch/i.test(err?.message || '')
          ) {
            lastErrorMessage = `Model ${candidate.id} timed out`
            modelCooldownUntil.set(candidate.id, Date.now() + COOLDOWN_MS)
            continue
          }
          throw err
        }
      }
    }

    throw new Error(`Gemini API busy/unavailable: ${lastErrorMessage}. Please retry in a few seconds.`)
  } finally {
    release()
  }
}
