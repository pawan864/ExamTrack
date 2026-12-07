'use server'

import dbConnect from '@/lib/mongodb'
import Assessment from '@/models/Assessment'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function addQuestion(assessmentId: string, questionData: any) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  const assessment = await Assessment.findOne({ _id: assessmentId, facultyId: session.userId })
  if (!assessment) throw new Error('Assessment not found')

  assessment.questions.push(questionData)
  await assessment.save()

  revalidatePath(`/faculty/exams/${assessmentId}`)
  return { success: true }
}

export async function deleteQuestion(assessmentId: string, questionId: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Not authenticated')

  const assessment = await Assessment.findOne({ _id: assessmentId, facultyId: session.userId })
  if (!assessment) throw new Error('Assessment not found')

  assessment.questions = assessment.questions.filter((q: any) => q._id.toString() !== questionId)
  await assessment.save()

  revalidatePath(`/faculty/exams/${assessmentId}`)
  return { success: true }
}
