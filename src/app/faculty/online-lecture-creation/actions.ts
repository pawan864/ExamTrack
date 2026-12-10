'use server'

import dbConnect from '@/lib/mongodb'
import LecturePractice from '@/models/LecturePractice'
import LectureNote from '@/models/LectureNote'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function createLecturePractice(formData: FormData) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  const title = formData.get('title') as string
  const examLabel = (formData.get('examLabel') as string) || 'Lecture Practice MCQ'
  const subject = (formData.get('subject') as string) || ''
  const topic = formData.get('topic') as string
  const category = (formData.get('category') as string) || 'Lecture Practice MCQ'
  const durationMinutes = Number(formData.get('duration')) || 30
  const totalMarks = Number(formData.get('totalMarks')) || 100

  const sections = (formData.getAll('sections') as string[]).filter(Boolean)
  const batches = (formData.getAll('batches') as string[]).filter(Boolean)
  const specificStudents = (formData.getAll('specificStudents') as string[]).filter(Boolean)

  const doc = await LecturePractice.create({
    facultyId: session.userId,
    title,
    examLabel,
    subject,
    topic,
    category,
    sourceType: 'manual',
    durationMinutes,
    totalMarks,
    sections,
    batches,
    specificStudents,
    status: 'Draft',
    questions: [],
  })

  revalidatePath('/faculty/online-lecture-creation')
  return { success: true, id: doc._id.toString() }
}

export async function createAILecturePractice(
  title: string,
  topic: string,
  category: string,
  sourceType: 'ai' | 'pdf',
  durationMinutes: number,
  totalMarks: number,
  questions: any[],
  scheduledFor?: Date,
  sections: string[] = [],
  batches: string[] = [],
  specificStudents: string[] = [],
  examLabel?: string,
  subject?: string,
  platformName?: string,
  examYear?: string,
  questionType?: string,
  tag?: string
) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  const doc = await LecturePractice.create({
    facultyId: session.userId,
    title,
    platformName: platformName || 'GenZ Career Wing',
    examLabel: examLabel || category || 'Lecture Practice MCQ',
    examYear: examYear || '',
    subject: subject || '',
    topic,
    questionType: questionType || 'MCQ',
    tag: tag || 'Practice MCQ',
    category: category || 'Lecture Practice MCQ',
    sourceType,
    durationMinutes,
    totalMarks,
    sections,
    batches,
    specificStudents,
    status: 'Draft',
    questions,
    scheduledFor,
  })

  revalidatePath('/faculty/online-lecture-creation')
  return { success: true, id: doc._id.toString(), item: JSON.parse(JSON.stringify(doc)) }
}

export async function toggleLecturePracticeStatus(id: string, currentStatus: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  const newStatus = currentStatus === 'Published' ? 'Draft' : 'Published'
  await LecturePractice.findOneAndUpdate(
    { _id: id, facultyId: session.userId },
    { status: newStatus }
  )

  revalidatePath('/faculty/online-lecture-creation')
  return { success: true }
}

export async function deleteLecturePractice(id: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  await LecturePractice.findOneAndDelete({ _id: id, facultyId: session.userId })
  revalidatePath('/faculty/online-lecture-creation')
  return { success: true }
}

export async function addLectureQuestion(
  id: string,
  questionData: { questionText: string; options: string[]; correctOptionIndex: number; marks: number }
) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  await LecturePractice.findOneAndUpdate(
    { _id: id, facultyId: session.userId },
    { $push: { questions: questionData } }
  )

  revalidatePath(`/faculty/online-lecture-creation/${id}`)
  revalidatePath('/faculty/online-lecture-creation')
  return { success: true }
}

export async function deleteLectureQuestion(id: string, questionId: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  await LecturePractice.findOneAndUpdate(
    { _id: id, facultyId: session.userId },
    { $pull: { questions: { _id: questionId } } }
  )

  revalidatePath(`/faculty/online-lecture-creation/${id}`)
  revalidatePath('/faculty/online-lecture-creation')
  return { success: true }
}

export async function createAILectureNote(data: {
  title: string
  platformName: string
  subject: string
  topic: string
  sourceFileName?: string
  sourceType?: 'ai' | 'file'
  slides: {
    slideNumber: number
    title: string
    subtitle?: string
    bulletPoints: string[]
    keyHighlight?: string
    example?: string
    speakerNotes?: string
  }[]
}) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  const created = await LectureNote.create({
    facultyId: session.userId,
    title: data.title,
    platformName: data.platformName || 'GenZ Career Wing',
    subject: data.subject || '',
    topic: data.topic || '',
    sourceFileName: data.sourceFileName || '',
    sourceType: data.sourceType || (data.sourceFileName ? 'file' : 'ai'),
    slides: (data.slides || []).map((s, idx) => ({
      slideNumber: s.slideNumber || idx + 1,
      title: s.title || `Slide ${idx + 1}`,
      subtitle: s.subtitle || '',
      bulletPoints: Array.isArray(s.bulletPoints) ? s.bulletPoints : [],
      keyHighlight: s.keyHighlight || '',
      example: s.example || '',
      speakerNotes: s.speakerNotes || '',
    })),
    status: 'Published',
  })

  revalidatePath('/faculty/online-lecture-creation')
  return {
    success: true,
    note: JSON.parse(JSON.stringify(created)),
  }
}

export async function toggleLectureNoteStatus(id: string, currentStatus: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  const newStatus = currentStatus === 'Published' ? 'Draft' : 'Published'
  await LectureNote.findOneAndUpdate(
    { _id: id, facultyId: session.userId },
    { status: newStatus }
  )

  revalidatePath('/faculty/online-lecture-creation')
  return { success: true, newStatus }
}

export async function deleteLectureNote(id: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  await LectureNote.findOneAndDelete({ _id: id, facultyId: session.userId })

  revalidatePath('/faculty/online-lecture-creation')
  return { success: true }
}
