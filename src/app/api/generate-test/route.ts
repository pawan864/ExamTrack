import { NextResponse } from 'next/server'
import { buildGeminiPartFromFile, type GeminiFilePart } from '@/lib/extract-document-text'

export async function POST(req: Request) {
  try {
    const formData = await req.formData()
    const topic = formData.get('topic') as string
    const numQuestions = parseInt(formData.get('numQuestions') as string) || 10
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

    const modelsToTry = ['gemini-3.8-flash', 'gemini-3.6-flash', 'gemini-2.5-flash']
    let geminiData: any = null
    let lastErrorMessage = 'Failed to generate test'

    for (const modelName of modelsToTry) {
      try {
        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts }],
              generationConfig: { temperature: 0.2 }
            }),
            signal: AbortSignal.timeout(60000),
          }
        )

        const data = await geminiRes.json()
        if (geminiRes.ok) {
          geminiData = data
          break
        }

        lastErrorMessage = data.error?.message || `Model ${modelName} failed`
        const isRetryable =
          geminiRes.status === 429 ||
          geminiRes.status === 503 ||
          geminiRes.status === 404 ||
          /high demand|overloaded|quota|not found/i.test(lastErrorMessage)

        if (!isRetryable) {
          throw new Error(`Gemini API Error: ${lastErrorMessage}`)
        }
      } catch (fetchErr: any) {
        if (fetchErr?.name === 'TimeoutError' || fetchErr?.name === 'AbortError') {
          lastErrorMessage = `Model ${modelName} timed out`
          continue
        }
        throw fetchErr
      }
    }

    if (!geminiData) {
      throw new Error(`Gemini API Error: ${lastErrorMessage}`)
    }

    let textResponse = geminiData.candidates?.[0]?.content?.parts?.[0]?.text
    if (!textResponse) {
      throw new Error('No valid response from AI')
    }

    textResponse = textResponse.replace(/^```json/i, '').replace(/```$/i, '').trim()

    let questions = []
    try {
      questions = JSON.parse(textResponse)
    } catch (e) {
      console.error("Failed to parse JSON:", textResponse)
      throw new Error('AI returned malformed JSON. Please try again.')
    }

    return NextResponse.json({ questions })

  } catch (error: any) {
    console.error('Test Generation Error:', error)
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 })
  }
}
