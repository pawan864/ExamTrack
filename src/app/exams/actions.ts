'use server'

import dbConnect from '@/lib/mongodb'
import Exam from '@/models/Exam'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

import { getSession } from '@/lib/auth'

export async function createExam(formData: FormData) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')
  
  const name = formData.get('name') as string
  const description = formData.get('description') as string
  const category = formData.get('category') as string
  const status = formData.get('status') as string
  
  const examDateStr = formData.get('examDate') as string
  const examDate = examDateStr ? new Date(examDateStr) : null
  
  const deadlineStr = formData.get('applicationDeadline') as string
  const applicationDeadline = deadlineStr ? new Date(deadlineStr) : null

  await Exam.create({
    userId: session.userId,
    name,
    description,
    category,
    status,
    examDate,
    applicationDeadline,
  })

  revalidatePath('/')
  revalidatePath('/exams')
  redirect('/exams')
}

export async function saveResult(examId: string, formData: FormData) {
  await dbConnect()
  
  const score = parseFloat(formData.get('score') as string)
  const maxScore = parseFloat(formData.get('maxScore') as string)
  const attempts = parseInt(formData.get('attempts') as string) || 1
  const remarks = formData.get('remarks') as string

  let percent = null
  if (!isNaN(score) && !isNaN(maxScore) && maxScore > 0) {
    percent = (score / maxScore) * 100
  }

  await Exam.findByIdAndUpdate(examId, {
    result: {
      score: isNaN(score) ? null : score,
      maxScore: isNaN(maxScore) ? null : maxScore,
      percent,
      attempts,
      remarks,
    },
    status: 'APPEARED'
  })

  revalidatePath(`/exams/${examId}`)
  revalidatePath('/results')
}
