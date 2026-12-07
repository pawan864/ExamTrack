import dbConnect from '@/lib/mongodb'
import Assessment from '@/models/Assessment'
import User from '@/models/User'
import Submission from '@/models/Submission'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import AssessmentsClient from './AssessmentsClient'

export default async function AssessmentsPage() {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const user = await User.findById(session.userId).lean()
  const studentIdStr = user?._id?.toString()

  const query: any = { status: 'Published' }
  
  if (user) {
    query.$or = [
      // Condition 1: Everything is empty (assign to everyone)
      { 
        $and: [
          { sections: { $size: 0 } },
          { batches: { $size: 0 } },
          { specificStudents: { $size: 0 } }
        ]
      },
      // Condition 2: Section matches
      { sections: user.section },
      // Condition 3: Batch matches
      { batches: user.batch },
      // Condition 4: specificStudents includes the student ID
      { specificStudents: studentIdStr }
    ]
  }

  const assessments = await Assessment.find(query).sort({ createdAt: -1 }).lean()
  const submissions = await Submission.find({ studentId: session.userId }).lean()

  // Sanitize for client
  const sanitizedAssessments = assessments.map((a: any) => ({
    _id: a._id.toString(),
    title: a.title,
    category: a.category,
    durationMinutes: a.durationMinutes,
    questions: { length: a.questions?.length || 0 }, // Only send length to save payload
    scheduledFor: a.scheduledFor ? a.scheduledFor.toISOString() : null,
  }))
  
  const sanitizedSubmissions = submissions.map((s: any) => ({
    _id: s._id.toString(),
    assessmentId: s.assessmentId.toString(),
    status: s.status,
  }))

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">Available Assessments</h1>
        <p className="text-slate-500 mt-1">Take exams and quizzes assigned by your educators.</p>
      </div>

      <AssessmentsClient assessments={sanitizedAssessments} submissions={sanitizedSubmissions} />
    </div>
  )
}
