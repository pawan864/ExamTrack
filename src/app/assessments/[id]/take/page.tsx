import dbConnect from '@/lib/mongodb'
import Assessment from '@/models/Assessment'
import Submission from '@/models/Submission'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import ExamTakerClient from './ExamTakerClient'
import { AlertCircle } from 'lucide-react'

export default async function TakeExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  await dbConnect()

  const [student, assessment, existingSubmission] = await Promise.all([
    User.findById(session.userId).select('name uniqueId').lean(),
    Assessment.findById(id).lean(),
    Submission.findOne({
      assessmentId: id,
      studentId: session.userId,
    }).lean(),
  ])

  const studentName = student?.name || 'Student'
  const studentUniqueId = student?.uniqueId || student?._id?.toString()

  if (!assessment) return <div>Assessment not found</div>

  // Check if already submitted
  if (existingSubmission?.status === 'Submitted' || existingSubmission?.status === 'Graded') {
    return (
      <div className="max-w-3xl mx-auto mt-10">
        <div className="bg-amber-50 border border-amber-200 text-amber-800 rounded-lg p-6 flex items-start">
          <AlertCircle className="h-6 w-6 mr-4 text-amber-600 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-bold">Already Submitted</h3>
            <p className="mt-1 text-sm">
              You have already completed this assessment. Please check your results on the dashboard.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Check if scheduled for future
  if (assessment.scheduledFor && new Date(assessment.scheduledFor) > new Date()) {
    return (
      <div className="max-w-3xl mx-auto mt-10">
        <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 text-blue-800 dark:text-blue-300 rounded-lg p-6 flex items-start">
          <AlertCircle className="h-6 w-6 mr-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
          <div>
            <h3 className="text-lg font-bold">Scheduled for Future</h3>
            <p className="mt-1 text-sm">
              This assessment is scheduled to start at <strong>{new Date(assessment.scheduledFor).toLocaleString()}</strong>. You cannot start it yet.
            </p>
          </div>
        </div>
      </div>
    )
  }

  // Atomically get or create In Progress submission without duplicate race conditions
  const totalMarks = assessment.questions.reduce((sum: number, q: any) => sum + (q.marks || 1), 0)
  const activeSubmission =
    existingSubmission ||
    (await Submission.findOneAndUpdate(
      {
        assessmentId: id,
        studentId: session.userId,
        status: 'In Progress',
      },
      {
        $setOnInsert: {
          assessmentId: id,
          studentId: session.userId,
          totalMarks,
          status: 'In Progress',
          answers: {},
          violations: { tabSwitches: 0, fullscreenExits: 0 },
        },
      },
      { upsert: true, new: true, lean: true }
    ))

  // Sanitize assessment to remove correctOptionIndex before passing to client!
  const sanitizedQuestions = assessment.questions.map((q: any) => ({
    _id: q._id.toString(),
    questionText: q.questionText,
    options: q.options,
    marks: q.marks
  }))

  const sanitizedAssessment = {
    _id: assessment._id.toString(),
    title: assessment.title,
    examType: assessment.examType,
    durationMinutes: assessment.durationMinutes,
    questions: sanitizedQuestions
  }
  
  const initialState = {
    answers: activeSubmission.answers || {},
    timeLeft: activeSubmission.timeLeft || null,
    violations: activeSubmission.violations || { tabSwitches: 0, fullscreenExits: 0 }
  }

  return (
    <div className="max-w-4xl mx-auto h-full pb-20">
      <ExamTakerClient 
        assessment={sanitizedAssessment} 
        userName={studentName} 
        studentId={studentUniqueId} 
        initialState={initialState}
      />
    </div>
  )
}
