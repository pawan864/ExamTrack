import { NextResponse } from 'next/server'
import { buildGeminiPartFromFile, type GeminiFilePart } from '@/lib/extract-document-text'
import { generateWithGeminiFallback } from '@/lib/gemini-client'

export interface GeneratedLectureSlide {
  slideNumber: number
  title: string
  subtitle: string
  bulletPoints: string[]
  keyHighlight: string
  example: string
  speakerNotes: string
}

function extractSlidesArray(rawText: string): any[] {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim()

  const parseCandidate = (text: string) => {
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed)) return parsed
    if (parsed && Array.isArray(parsed.slides)) return parsed.slides
    throw new Error('Response is not a lecture slides array')
  }

  try {
    return parseCandidate(cleaned)
  } catch {
    const firstBracket = cleaned.indexOf('[')
    const lastBracket = cleaned.lastIndexOf(']')
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      return parseCandidate(cleaned.slice(firstBracket, lastBracket + 1))
    }
    throw new Error('AI returned malformed JSON for lecture slides. Please try again.')
  }
}

function normalizeSlides(rawSlides: any[]): GeneratedLectureSlide[] {
  return rawSlides
    .filter((s) => s && typeof s.title === 'string' && s.title.trim().length > 0)
    .map((s, idx) => {
      const bulletPoints = Array.isArray(s.bulletPoints)
        ? s.bulletPoints.map((b: unknown) => String(b ?? '').trim()).filter(Boolean)
        : Array.isArray(s.points)
          ? s.points.map((b: unknown) => String(b ?? '').trim()).filter(Boolean)
          : []

      return {
        slideNumber: idx + 1,
        title: String(s.title).trim(),
        subtitle: typeof s.subtitle === 'string' ? s.subtitle.trim() : '',
        bulletPoints:
          bulletPoints.length > 0
            ? bulletPoints
            : [String(s.summary || s.content || s.speakerNotes || s.title).trim()],
        keyHighlight: typeof s.keyHighlight === 'string' ? s.keyHighlight.trim() : '',
        example: typeof s.example === 'string' ? s.example.trim() : '',
        speakerNotes: typeof s.speakerNotes === 'string' ? s.speakerNotes.trim() : '',
      }
    })
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const title = ((formData.get('title') as string) || '').trim()
    const subject = ((formData.get('subject') as string) || '').trim()
    const topic = ((formData.get('topic') as string) || '').trim()
    const customPrompt = ((formData.get('customPrompt') as string) || '').trim()
    const rawNumSlides = parseInt((formData.get('numSlides') as string) || '8', 10) || 8
    const numSlides = Math.min(Math.max(rawNumSlides, 1), 30)
    const file = formData.get('file') as File | null

    const geminiKey = (process.env.GEMINI_API_KEY?.trim() || '').replace(/^["']+|["']+$/g, '')
    if (!geminiKey) {
      return NextResponse.json(
        { error: 'GEMINI_API_KEY is required to generate AI lecture slides.' },
        { status: 500 }
      )
    }

    const hasFile = !!(file && file.size > 0)
    if (!hasFile && !title && !topic && !customPrompt) {
      return NextResponse.json(
        { error: 'Please provide a topic/prompt or upload a study material file.' },
        { status: 400 }
      )
    }

    const contextLines = [
      title ? `Lecture Title: ${title}` : '',
      subject ? `Subject: ${subject}` : '',
      topic ? `Topic: ${topic}` : '',
      customPrompt ? `Teaching Instructions: ${customPrompt}` : '',
    ]
      .filter(Boolean)
      .join('\n')

    const prompt = `${
      hasFile
        ? `Convert the uploaded document / presentation / image / spreadsheet into a structured, clear, slide-wise teaching lecture of ${numSlides} slides so a teacher can teach it step by step in class.`
        : `Create a structured, comprehensive, slide-wise teaching lecture of ${numSlides} slides so a teacher can teach this topic clearly in class.`
    }

${contextLines}

Return ONLY a valid JSON array of ${numSlides} slide objects. Do not include markdown fences.
Each slide MUST follow this exact JSON schema:
[
  {
    "slideNumber": 1,
    "title": "Clear Slide Heading",
    "subtitle": "Short sub-heading or section label",
    "bulletPoints": [
      "Concise teaching point 1",
      "Concise teaching point 2",
      "Concise teaching point 3",
      "Concise teaching point 4"
    ],
    "keyHighlight": "Core formula, rule, definition, or key takeaway (empty string if none)",
    "example": "Short practical example or solved sample (empty string if none)",
    "speakerNotes": "Clear teacher explanation & talking points to explain this slide to students"
  }
]`

    const parts: GeminiFilePart[] = [{ text: prompt }]

    if (hasFile && file) {
      try {
        const filePart = await buildGeminiPartFromFile(file)
        parts.push(filePart)
      } catch (fileErr: any) {
        return NextResponse.json(
          { error: fileErr?.message || 'Unable to process the uploaded file.' },
          { status: 400 }
        )
      }
    }

    const { text: textResponse, modelUsed } = await generateWithGeminiFallback(geminiKey, {
      parts,
      temperature: 0.3,
      responseMimeType: 'application/json',
      systemInstruction:
        'You are an expert university lecturer and curriculum designer. Organize study materials into crisp, pedagogical, slide-by-slide teaching notes suitable for live classroom delivery. Always return valid JSON strictly matching the schema.',
    })

    const parsedSlides = extractSlidesArray(textResponse)
    const slides = normalizeSlides(parsedSlides)

    if (slides.length === 0) {
      throw new Error('AI returned empty lecture slides. Please try again.')
    }

    return NextResponse.json({ slides, modelUsed })
  } catch (error: any) {
    console.error('Lecture Slide Generation Error:', error)
    return NextResponse.json(
      { error: error?.message || 'Failed to generate lecture notes.' },
      { status: 500 }
    )
  }
}
