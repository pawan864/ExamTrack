import dbConnect from '@/lib/mongodb'
import Assessment from '@/models/Assessment'
import Submission from '@/models/Submission'
import '@/models/User'
import AdminExamsClient, { AdminExamItem } from './AdminExamsClient'

export default async function AdminExamsPage({
  searchParams,
}: {
  searchParams: Promise<{ play?: string; status?: string }>
}) {
  await dbConnect()
  const { play, status } = await searchParams

  const assessments = await Assessment.find()
    .populate('facultyId', 'name email')
    .sort({ createdAt: -1 })
    .lean()

  const submissionCountsRaw = await Submission.aggregate([
    { $match: { status: { $in: ['Submitted', 'Graded'] } } },
    { $group: { _id: '$assessmentId', count: { $sum: 1 } } },
  ])

  const countMap = new Map<string, number>()
  for (const row of submissionCountsRaw) {
    if (row._id) {
      countMap.set(row._id.toString(), row.count)
    }
  }

  const exams: AdminExamItem[] = assessments.map((a: any) => ({
    _id: a._id.toString(),
    title: a.title || 'Untitled Exam',
    category: a.category || '',
    examType: a.examType || 'General',
    status: a.status || 'Draft',
    durationMinutes: a.durationMinutes ?? 60,
    totalMarks: a.totalMarks ?? 100,
    questionCount: Array.isArray(a.questions) ? a.questions.length : 0,
    questions: Array.isArray(a.questions)
      ? a.questions.map((q: any) => ({
          question: q.questionText,
          options: q.options || [],
          correctAnswer: q.correctOptionIndex ?? 0,
          marks: q.marks ?? 1,
        }))
      : [],
    submissionCount: countMap.get(a._id.toString()) ?? 0,
    facultyName: a.facultyId?.name || 'Unknown Faculty',
    facultyEmail: a.facultyId?.email || '',
    sections: Array.isArray(a.sections) ? a.sections : [],
    batches: Array.isArray(a.batches) ? a.batches : [],
    scheduledFor: a.scheduledFor ? new Date(a.scheduledFor).toISOString() : null,
    createdAt: a.createdAt ? new Date(a.createdAt).toISOString() : new Date().toISOString(),
  }))

  return (
    <AdminExamsClient
      exams={exams}
      initialPlayId={play || null}
      initialStatus={status === 'Published' || status === 'Draft' ? status : 'ALL'}
    />
  )
}
