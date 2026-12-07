import dbConnect from '@/lib/mongodb'
import Assessment from '@/models/Assessment'
import { getSession } from '@/lib/auth'
import ExamBuilderClient from './ExamBuilderClient'
import { redirect } from 'next/navigation'

export default async function ExamBuilderPage({ params }: { params: Promise<{ id: string }> }) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const { id } = await params

  // Check for valid MongoDB ObjectId format
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    redirect('/faculty/exams')
  }

  const assessment = await Assessment.findOne({ _id: id, facultyId: session.userId }).lean()
  if (!assessment) redirect('/faculty/exams')

  // Serialize IDs
  const serialized = {
    ...assessment,
    _id: assessment._id.toString(),
    facultyId: assessment.facultyId.toString(),
    questions: assessment.questions.map((q: any) => ({
      ...q,
      _id: q._id.toString()
    })),
    createdAt: assessment.createdAt.toISOString(),
    updatedAt: assessment.updatedAt.toISOString(),
  }

  return <ExamBuilderClient assessment={serialized} />
}
