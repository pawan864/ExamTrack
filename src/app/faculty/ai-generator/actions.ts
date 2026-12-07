'use server'

import dbConnect from '@/lib/mongodb'
import MockTest from '@/models/MockTest'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function saveGeneratedTest(title: string, topic: string, questions: any[], scheduledAt?: Date) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  const newTest = await MockTest.create({
    userId: session.userId,
    title,
    topic,
    questions,
    status: 'pending',
    scheduledAt
  })

  revalidatePath('/faculty/ai-generator')
  return newTest._id.toString()
}

export async function submitTestScore(testId: string, score: number, totalScore: number, environmentDetails?: any, violations?: any, userAnswers?: Record<number, number>) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await MockTest.updateOne(
    { _id: testId, userId: session.userId },
    { $set: { status: 'completed', score, totalScore, environmentDetails, violations, userAnswers } }
  )

  revalidatePath('/faculty/ai-generator')
  revalidatePath(`/faculty/ai-generator/${testId}`)
}

export async function deleteMockTest(testId: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await MockTest.deleteOne({ _id: testId, userId: session.userId })
  revalidatePath('/faculty/ai-generator')
}
