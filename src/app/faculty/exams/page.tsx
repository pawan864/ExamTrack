import dbConnect from '@/lib/mongodb'
import Assessment from '@/models/Assessment'
import Submission from '@/models/Submission'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import FacultyExamsClient from './FacultyExamsClient'
import { redirect } from 'next/navigation'

export default async function FacultyExamsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')
  const { tab } = await searchParams

  const exams = await Assessment.find({ facultyId: session.userId })
    .sort({ createdAt: -1 })
    .lean()

  const examIds = exams.map(e => e._id)
  const submissionsRaw = await Submission.find({ assessmentId: { $in: examIds }, status: { $in: ['Submitted', 'Graded'] } })
    .populate('studentId', 'name email section')
    .populate('assessmentId', 'title category')
    .sort({ submittedAt: -1 })
    .lean()

  const faculty = await User.findById(session.userId).lean()
  const myStudents = await User.find({
    role: 'student',
    $or: [
      { section: { $in: faculty?.sectionsTaught || [] } },
      { batch: { $in: faculty?.batchesTaught || [] } }
    ]
  }).select('name studentId section batch email').lean()

  // Serialize everything fully for client component
  const serializedExams = JSON.parse(JSON.stringify(exams))
  const serializedSubmissions = JSON.parse(JSON.stringify(submissionsRaw))
  const serializedStudents = JSON.parse(JSON.stringify(myStudents))

  return <FacultyExamsClient 
    initialExams={serializedExams} 
    submissions={serializedSubmissions} 
    myStudents={serializedStudents}
    faculty={JSON.parse(JSON.stringify(faculty))}
    initialTab={tab === 'ai' || tab === 'results' ? tab : 'manage'}
  />
}
