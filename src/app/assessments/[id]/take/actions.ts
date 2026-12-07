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
  
  const assessment = await Assessment.findById(assessmentId)
  if (!assessment) throw new Error('Assessment not found')

  // Find the in-progress submission
  const submission = await Submission.findOne({
    assessmentId,
    studentId: session.userId,
    status: 'In Progress'
  })

  if (!submission) throw new Error('No active submission found')

  // Auto-grade
  let score = 0
  let totalMarks = 0

  assessment.questions.forEach((q: any, index: number) => {
    totalMarks += q.marks
    const studentAnswer = answers[index.toString()]
    if (studentAnswer !== undefined && studentAnswer === q.correctOptionIndex) {
      score += q.marks
    }
  })

  submission.answers = answers
  submission.score = score
  submission.totalMarks = totalMarks
  submission.status = 'Submitted'
  submission.submittedAt = new Date()
  submission.violations = violations

  await submission.save()

  revalidatePath('/results')
  revalidatePath('/assessments')

  return { success: true, score, totalMarks }
}

export async function syncProgress(assessmentId: string, answers: Record<string, number>, timeLeft: number, violations: any) {
  const session = await getSession()
  if (!session?.userId) return { error: 'Unauthorized' }

  await dbConnect()

  const submission = await Submission.findOne({
    assessmentId,
    studentId: session.userId,
    status: 'In Progress'
  })

  if (!submission) return { error: 'No active submission found' }

  submission.answers = answers
  submission.timeLeft = timeLeft
  submission.violations = violations

  await submission.save()

  return { success: true }
}
