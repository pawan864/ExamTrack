'use server'

import dbConnect from '@/lib/mongodb'
import Assessment from '@/models/Assessment'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function createAssessment(formData: FormData) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  const title = formData.get('title') as string
  const category = formData.get('category') as string
  const examType = formData.get('examType') as string || 'General'
  const durationMinutes = Number(formData.get('duration')) || 60
  const totalMarks = Number(formData.get('totalMarks')) || 100
  
  const sections = (formData.getAll('sections') as string[]).filter(Boolean)
  const batches = (formData.getAll('batches') as string[]).filter(Boolean)
  const specificStudents = (formData.getAll('specificStudents') as string[]).filter(Boolean)

  const assessment = await Assessment.create({
    facultyId: session.userId,
    title,
    category,
    examType,
    durationMinutes,
    totalMarks,
    sections,
    batches,
    specificStudents,
    status: 'Draft',
    questions: []
  })

  revalidatePath('/faculty/exams')
  return { success: true, assessmentId: assessment._id.toString() }
}

export async function createAIAssessment(
  title: string, 
  category: string, 
  examType: string,
  durationMinutes: number, 
  totalMarks: number,
  questions: any[], 
  scheduledFor?: Date,
  sections: string[] = [],
  batches: string[] = [],
  specificStudents: string[] = []
) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  const assessment = await Assessment.create({
    facultyId: session.userId,
    title,
    category,
    examType,
    durationMinutes,
    totalMarks,
    sections,
    batches,
    specificStudents,
    status: 'Draft',
    questions: questions,
    scheduledFor
  })

  revalidatePath('/faculty/exams')
  return { success: true, assessmentId: assessment._id.toString() }
}

export async function toggleAssessmentStatus(assessmentId: string, currentStatus: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  const newStatus = currentStatus === 'Published' ? 'Draft' : 'Published'
  await Assessment.findOneAndUpdate(
    { _id: assessmentId, facultyId: session.userId },
    { status: newStatus }
  )

  revalidatePath('/faculty/exams')
  return { success: true }
}

export async function deleteAssessment(assessmentId: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  await Assessment.findOneAndDelete({ _id: assessmentId, facultyId: session.userId })
  revalidatePath('/faculty/exams')
  return { success: true }
}
