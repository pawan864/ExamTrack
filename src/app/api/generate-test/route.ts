import { NextResponse } from 'next/server'
import { buildGeminiPartFromFile, type GeminiFilePart } from '@/lib/extract-document-text'
import { generateWithGeminiFallback } from '@/lib/gemini-client'

function extractQuestionsArray(rawText: string): any[] {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```\s*$/i, '')
    .trim()

  const parseCandidate = (text: string) => {
    const parsed = JSON.parse(text)
    if (Array.isArray(parsed)) return parsed
    if (parsed && Array.isArray(parsed.questions)) return parsed.questions
    throw new Error('Response is not a question array')
  }

  try {
    return parseCandidate(cleaned)
  } catch {
    const firstBracket = cleaned.indexOf('[')
    const lastBracket = cleaned.lastIndexOf(']')
    if (firstBracket !== -1 && lastBracket > firstBracket) {
      return parseCandidate(cleaned.slice(firstBracket, lastBracket + 1))
    }
    throw new Error('AI returned malformed JSON. Please try again.')
  }
}

function normalizeQuestions(rawQuestions: any[]) {
  return rawQuestions
    .filter((q) => q && typeof q.question === 'string' && q.question.trim().length > 0)
    .map((q) => {
      const options = Array.isArray(q.options)
        ? q.options.map((opt: unknown) => String(opt ?? '').trim()).filter(Boolean)
        : []
      const isSubjective = q.type === 'subjective' || options.length < 2
      const rawCorrect = typeof q.correctAnswer === 'number' ? q.correctAnswer : 0
      const safeCorrect =
        isSubjective ? -1 : rawCorrect >= 0 && rawCorrect < options.length ? rawCorrect : 0

      return {
        type: isSubjective ? 'subjective' : 'mcq',
        question: q.question.trim(),
        options: isSubjective ? [] : options,
        correctAnswer: safeCorrect,
        ...(q.modelAnswer ? { modelAnswer: String(q.modelAnswer).trim() } : {}),
      }
    })
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const topic = formData.get('topic') as string
    const rawNumQuestions = parseInt(formData.get('numQuestions') as string, 10) || 10
    const numQuestions = Math.min(Math.max(rawNumQuestions, 1), 100)
    const file = formData.get('file') as File | null
    const mode = formData.get('mode') as string | null
    const customPrompt = (formData.get('customPrompt') as string | null)?.trim() || ''
    const questionType = (formData.get('questionType') as string | null)?.trim() || 'MCQ'
    const tag = (formData.get('tag') as string | null)?.trim() || ''

    const geminiKey = (process.env.GEMINI_API_KEY?.trim() || '').replace(/^["']+|["']+$/g, '')
    if (!geminiKey) {
      return NextResponse.json({ error: 'GEMINI_API_KEY is required to generate mock tests.' }, { status: 500 })
    }

    const hasFile = !!(file && file.size > 0)
    const tagInstruction = tag ? `\nContent Tag / Style: ${tag}` : ''
    const extraInstructions = `${tagInstruction}${customPrompt ? `\nPrompt / Instructions: ${customPrompt}` : ''}`

    if (!hasFile && !topic?.trim() && !customPrompt) {
      return NextResponse.json({ error: 'Please provide a topic, prompt, or upload a file.' }, { status: 400 })
    }

    const normalizedType = questionType.toLowerCase()
    const formatInstruction =
      normalizedType === 'subjective'
        ? `Question Type: Subjective (descriptive/short/long answer questions, NO multiple-choice options).
You MUST return ONLY a valid JSON array of objects. Do not include markdown blocks like \`\`\`json. Just the raw JSON.
Format:
[
  {
    "type": "subjective",
    "question": "Explain / Derive / Solve...?",
    "options": [],
    "correctAnswer": -1,
    "modelAnswer": "Clear, complete model answer and key steps."
  }
]`
        : normalizedType === 'mix'
          ? `Question Type: Mix (include a balanced mix of BOTH multiple-choice questions AND subjective questions).
You MUST return ONLY a valid JSON array of objects. Do not include markdown blocks like \`\`\`json. Just the raw JSON.
Format:
[
  {
    "type": "mcq",
    "question": "MCQ question...?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctAnswer": 1
  },
  {
    "type": "subjective",
    "question": "Subjective question...?",
    "options": [],
    "correctAnswer": -1,
    "modelAnswer": "Clear model answer / solution."
  }
]`
          : normalizedType === 'mcq'
            ? `Question Type: MCQ (4-option multiple choice questions).
You MUST return ONLY a valid JSON array of objects. Do not include markdown blocks like \`\`\`json. Just the raw JSON.
Format:
[
  {
    "type": "mcq",
    "question": "What is...?",
    "options": ["A", "B", "C", "D"],
    "correctAnswer": 1
  }
]`
            : `Question Type: ${questionType} (follow this question style; use "type": "mcq" with 4 options + correctAnswer for objective/MCQ questions, and "type": "subjective" with options: [] + modelAnswer for descriptive/subjective questions).
You MUST return ONLY a valid JSON array of objects. Do not include markdown blocks like \`\`\`json. Just the raw JSON.
Format:
[
  {
    "type": "mcq",
    "question": "...",
    "options": ["A", "B", "C", "D"],
    "correctAnswer": 1
  },
  {
    "type": "subjective",
    "question": "...",
    "options": [],
    "correctAnswer": -1,
    "modelAnswer": "Model answer..."
  }
]`

    const prompt = !hasFile
      ? `Generate exactly ${numQuestions} high-quality questions based on the following user details and prompt.
${topic ? `Context / Exam / Topic: ${topic}` : ''}${extraInstructions}

${formatInstruction}`
      : mode === 'pdf-mcq'
        ? `Extract up to ${numQuestions} questions directly from the provided document/image/slides if it matches the requested question type, or generate ${numQuestions} practice questions based strictly on the provided file content and instructions.
Topic: ${topic || 'Use provided file'}${extraInstructions}

${formatInstruction}`
        : `Generate a ${numQuestions}-question multiple choice mock test based strictly on the provided document, image, slides, or topic.
Topic: ${topic || 'Use provided document'}${extraInstructions}

You MUST return ONLY a valid JSON array of objects. Do not include markdown blocks like \`\`\`json. Just the raw JSON.
Format:
[
  {
    "question": "What is...?",
    "options": ["A", "B", "C", "D"],
    "correctAnswer": 1 // Index of the correct option (0-3)
  }
]`

    const parts: GeminiFilePart[] = [{ text: prompt }]

    // Convert PDFs & images to Gemini inlineData, and extract text from PPT/PPTX, DOC/DOCX, TXT/MD/CSV, XLS/XLSX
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
      temperature: 0.2,
      responseMimeType: 'application/json',
      systemInstruction:
        'You are an expert academic assessment author. Return accurate, unambiguous exam questions strictly matching the requested count and JSON schema. Verify every correctAnswer index matches the exact correct option (0-based).',
    })

    const parsedQuestions = extractQuestionsArray(textResponse)
    const questions = normalizeQuestions(parsedQuestions)

    if (questions.length === 0) {
      throw new Error('AI returned an empty question list. Please try again.')
    }

    return NextResponse.json({ questions, modelUsed })

  } catch (error: any) {
    console.error('Test Generation Error:', error)
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
  }
}
