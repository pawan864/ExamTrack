import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import Assessment from '@/models/Assessment'
import Submission from '@/models/Submission'
import User from '@/models/User'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckSquare, AlertTriangle, FileText, Clock, User as UserIcon } from 'lucide-react'

export default async function FacultyGradingPage() {
  await dbConnect()
  const session = await getSession()
  if (!session || session.role !== 'faculty') redirect('/login')

  // 1. Fetch only the assessments created by THIS faculty
  const myAssessments = await Assessment.find({ facultyId: session.userId }).lean()
  const myAssessmentIds = myAssessments.map((a: any) => a._id)

  // 2. Fetch submissions ONLY for those specific assessments
  const submissions = await Submission.find({ assessmentId: { $in: myAssessmentIds } })
    .populate('studentId', 'name email')
    .populate('assessmentId', 'title')
    .sort({ submittedAt: -1 })
    .lean()

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <CheckSquare className="w-8 h-8 text-emerald-600" />
          Submissions & Grading
        </h1>
        <p className="text-slate-500 mt-2 text-lg max-w-2xl">
          Review submissions for exams you have created. You will only see results for your own assessments.
        </p>
      </div>

      {submissions.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-10 h-10 text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">No Submissions Yet</h3>
          <p className="text-slate-500 mt-2 max-w-md mx-auto">
            Once students take your exams, their submissions will automatically appear here for your review.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {submissions.map((sub: any) => (
            <Card key={sub._id.toString()} className="hover:shadow-md transition-all border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="flex flex-col md:flex-row md:items-center p-6 gap-6">
                
                {/* Student Info */}
                <div className="flex items-center gap-4 md:w-1/4 shrink-0">
                  <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 flex items-center justify-center font-bold text-lg">
                    {sub.studentId?.name ? sub.studentId.name.charAt(0).toUpperCase() : '?'}
                  </div>
                  <div>
                    <h4 className="font-semibold text-slate-800 dark:text-slate-100">{sub.studentId?.name || 'Unknown Student'}</h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{sub.studentId?.email}</p>
                  </div>
                </div>

                {/* Exam Info */}
                <div className="md:w-1/3 space-y-1">
                  <h4 className="font-medium text-slate-700 dark:text-slate-300">{sub.assessmentId?.title || 'Unknown Exam'}</h4>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Clock className="w-3.5 h-3.5" />
                    {sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : 'In Progress'}
                  </div>
                </div>

                {/* Status & Violations */}
                <div className="md:w-1/4 flex flex-col gap-2">
                  <div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      sub.status === 'Submitted' || sub.status === 'Graded' ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' : 
                      'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                    }`}>
                      {sub.status}
                    </span>
                  </div>
                  {(sub.violations?.tabSwitches > 0 || sub.violations?.fullscreenExits > 0) && (
                    <div className="flex items-center text-xs font-medium text-red-600 dark:text-red-400">
                      <AlertTriangle className="w-3.5 h-3.5 mr-1" />
                      {sub.violations.tabSwitches} tab switch violations
                    </div>
                  )}
                </div>

                {/* Score */}
                <div className="md:w-1/6 text-right md:ml-auto">
                  {sub.status !== 'In Progress' && sub.score !== null ? (
                    <div>
                      <div className="text-2xl font-bold text-slate-800 dark:text-slate-100">
                        {sub.score} <span className="text-sm text-slate-400 font-normal">/ {sub.totalMarks}</span>
                      </div>
                      <div className="text-xs font-semibold text-slate-500 mt-1 uppercase">Score</div>
                    </div>
                  ) : (
                    <div className="text-sm font-medium text-slate-400 italic">Pending...</div>
                  )}
                </div>
                
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
