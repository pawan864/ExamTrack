import { getSession } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import dbConnect from '@/lib/mongodb'
import Assessment from '@/models/Assessment'
import { TestPlayerClient } from './PreviewPlayerClient'
import mongoose from 'mongoose'

export default async function AssessmentPreviewPage({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const resolvedParams = await params
  const id = resolvedParams.id

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound()
  }

  await dbConnect()

  const assessment = await Assessment.findOne({ _id: id, facultyId: session.userId }).lean()
  
  if (!assessment) {
    notFound()
  }
  
  // Transform Assessment into the MockTest format expected by the Player
  const mockFormatTest = {
    ...assessment,
    _id: assessment._id.toString(),
    title: `[PREVIEW] ${assessment.title}`,
    questions: assessment.questions.map((q: any) => ({
      question: q.questionText,
      options: q.options,
      correctAnswer: q.correctOptionIndex
    })),
    status: 'pending',
    totalScore: null,
    score: null,
    userAnswers: {}
  }
  
  const User = (await import('@/models/User')).default
  const user = await User.findById(session.userId).lean()
  const userName = user?.name || session.email?.split('@')[0] || 'Faculty Preview'

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <TestPlayerClient test={mockFormatTest} userName={userName} isPreview={true} />
    </div>
  )
}
