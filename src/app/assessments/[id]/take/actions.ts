'use server'

import dbConnect from '@/lib/mongodb'
import Assessment from '@/models/Assessment'
import Submission from '@/models/Submission'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function submitExam(assessmentId: string, answers: Record<string, number>, violations: any) {
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await dbConnect()
  
  const assessment = await Assessment.findById(assessmentId).select('questions').lean()
  if (!assessment) throw new Error('Assessment not found')

  // Auto-grade cleanly
  let score = 0
  let totalMarks = 0

  ;(assessment.questions || []).forEach((q: any, index: number) => {
    const qMarks = q.marks || 1
    totalMarks += qMarks
    const studentAnswer = answers[index.toString()]
    if (studentAnswer !== undefined && studentAnswer === q.correctOptionIndex) {
      score += qMarks
    }
  })

  // Atomic update prevents duplicate submits and VersionError races under high load
  const updatedSubmission = await Submission.findOneAndUpdate(
    {
      assessmentId,
      studentId: session.userId,
      status: 'In Progress',
    },
    {
      $set: {
        answers,
        score,
        totalMarks,
        status: 'Submitted',
        submittedAt: new Date(),
        violations,
      },
    },
    { new: true, lean: true }
  )

  if (!updatedSubmission) {
    // Idempotent check: if already submitted (e.g. double click or retry), return existing result
    const alreadySubmitted = await Submission.findOne({
      assessmentId,
      studentId: session.userId,
      status: { $in: ['Submitted', 'Graded'] },
    }).lean()

    if (alreadySubmitted) {
      return {
        success: true,
        score: alreadySubmitted.score ?? score,
        totalMarks: alreadySubmitted.totalMarks ?? totalMarks,
      }
    }

    throw new Error('No active submission found')
  }

  revalidatePath('/results')
  revalidatePath('/assessments')

  return { success: true, score, totalMarks }
}

export async function syncProgress(assessmentId: string, answers: Record<string, number>, timeLeft: number, violations: any) {
  const session = await getSession()
  if (!session?.userId) return { error: 'Unauthorized' }

  await dbConnect()

  const result = await Submission.updateOne(
    {
      assessmentId,
      studentId: session.userId,
      status: 'In Progress',
    },
    {
      $set: {
        answers,
        timeLeft,
        violations,
      },
    }
  )

  if (result.matchedCount === 0) return { error: 'No active submission found' }

  return { success: true }
}
