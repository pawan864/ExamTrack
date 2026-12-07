import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Assessment from '@/models/Assessment'
import Submission from '@/models/Submission'
import User from '@/models/User'
import Link from 'next/link'
import { FileText, Users, CheckSquare, TrendingUp, BookOpen, Calendar, ArrowRight } from 'lucide-react'
import Announcement from '@/models/Announcement'
import { AnnouncementsWidget } from '@/components/dashboard/AnnouncementsWidget'
import { MotionStagger, MotionItem } from '@/components/MotionPrimitives'

export default async function FacultyDashboard() {
  await dbConnect()
  const session = await getSession()
  if (!session) redirect('/login')

  const user = await User.findById(session.userId).lean()
  if (!user || user.role !== 'faculty') redirect('/login')
  
  // Real-time metrics
  const assessments = await Assessment.find({ facultyId: session.userId }).sort({ createdAt: -1 }).lean()
  const assessmentIds = assessments.map((a: any) => a._id)
  
  const totalStudents = await User.countDocuments({ role: 'student', assignedFacultyId: session.userId })
  
  const submissions = await Submission.find({ assessmentId: { $in: assessmentIds } })
    .populate('studentId', 'name')
    .sort({ createdAt: -1 })
    .lean()

  const pendingGrades = submissions.filter((s: any) => s.status === 'Submitted').length
  
  // Calculate average performance (only for graded submissions)
  const gradedSubmissions = submissions.filter((s: any) => s.status === 'Submitted' || s.status === 'Graded')
  let avgPerformance = 0
  if (gradedSubmissions.length > 0) {
    const totalScore = gradedSubmissions.reduce((acc: number, s: any) => acc + (s.score || 0), 0)
    const maxScore = gradedSubmissions.reduce((acc: number, s: any) => acc + (s.totalMarks || 1), 0)
    avgPerformance = Math.round((totalScore / maxScore) * 100)
  }

  // Calculate active courses (unique categories)
  const activeCourses = new Set(assessments.map((a: any) => a.category || 'General')).size

  // Fetch announcements targeted at all or faculty, plus those created by this faculty
  const announcements = await Announcement.find({
    $or: [
      { targetAudience: 'all' },
      { targetAudience: 'faculty' },
      { createdBy: session.userId }
    ]
  }).sort({ createdAt: -1 }).limit(5).lean()

  return (
    <MotionStagger className="space-y-6 max-w-[1400px] mx-auto pb-12">
      <MotionItem>
      <div className="bg-gradient-to-r from-emerald-900 to-emerald-700 rounded-2xl p-5 sm:p-8 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white opacity-5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5 sm:gap-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mb-2">Welcome back, {user?.name || 'Educator'}!</h1>
            <p className="text-sm sm:text-base text-emerald-100 max-w-xl">
              You have {pendingGrades} exams waiting for review. Manage your students, exams, and grading from your centralized dashboard.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link href="/faculty/exams" className="flex-1 sm:flex-none">
              <button className="w-full sm:w-auto bg-white text-emerald-700 px-5 py-2.5 rounded-lg font-medium shadow-sm hover:bg-emerald-50 transition-colors">
                Create New Exam
              </button>
            </Link>
            <Link href="/faculty/students" className="flex-1 sm:flex-none">
              <button className="w-full sm:w-auto bg-emerald-800/50 hover:bg-emerald-800/70 text-white border border-emerald-500/30 px-5 py-2.5 rounded-lg font-medium transition-colors backdrop-blur-sm">
                View Students
              </button>
            </Link>
          </div>
        </div>
      </div>
      </MotionItem>

      <MotionStagger className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: "Active Subjects", value: activeCourses.toString(), icon: BookOpen, color: "text-blue-500", bg: "bg-blue-50 dark:bg-blue-500/10" },
          { label: "Total Students", value: totalStudents.toString(), icon: Users, color: "text-emerald-500", bg: "bg-emerald-50 dark:bg-emerald-500/10" },
          { label: "Pending Grades", value: pendingGrades.toString(), icon: CheckSquare, color: "text-amber-500", bg: "bg-amber-50 dark:bg-amber-500/10" },
          { label: "Avg. Performance", value: `${avgPerformance}%`, icon: TrendingUp, color: "text-purple-500", bg: "bg-purple-50 dark:bg-purple-500/10" },
        ].map((stat, i) => (
          <MotionItem key={i}>
          <div className="bg-white dark:bg-slate-900 rounded-xl p-6 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-300 flex items-center gap-4">
            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${stat.bg}`}>
              <stat.icon className={`w-6 h-6 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
              <h3 className="text-2xl font-bold text-slate-800 dark:text-slate-100">{stat.value}</h3>
            </div>
          </div>
          </MotionItem>
        ))}
      </MotionStagger>

      <MotionItem>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Big Area: Announcements Widget */}
        <div className="lg:col-span-2 flex flex-col min-h-[400px] lg:h-[600px]">
          {/* @ts-ignore */}
          <AnnouncementsWidget announcements={announcements} role="faculty" />
        </div>

        {/* Right Area: Quick Actions & Recent Exams */}
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Link href="/faculty/exams">
                <button className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all group">
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                    <FileText className="w-5 h-5" />
                    <span className="font-medium">Draft New Exam</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500" />
                </button>
              </Link>
              <Link href="/faculty/grading">
                <button className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all group">
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                    <CheckSquare className="w-5 h-5" />
                    <span className="font-medium">Grade Submissions</span>
                  </div>
                  {pendingGrades > 0 && (
                    <div className="w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{pendingGrades}</div>
                  )}
                </button>
              </Link>
              <Link href="/faculty/students">
                <button className="w-full flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 hover:border-emerald-500 dark:hover:border-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-all group">
                  <div className="flex items-center gap-3 text-slate-700 dark:text-slate-300 group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                    <Users className="w-5 h-5" />
                    <span className="font-medium">Manage Roster</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-500" />
                </button>
              </Link>
            </div>
          </div>
          
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col max-h-[500px]">
            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/20 shrink-0">
              <h3 className="font-bold text-slate-800 dark:text-slate-100">Recent Exams</h3>
              <Link href="/faculty/exams" className="text-xs text-emerald-600 font-medium hover:text-emerald-700">View All</Link>
            </div>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 overflow-y-auto">
              {assessments.length === 0 ? (
                <div className="p-8 text-center text-slate-500 text-sm">No exams created yet.</div>
              ) : assessments.slice(0, 5).map((exam: any) => (
                <div key={exam._id.toString()} className="p-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm line-clamp-1">{exam.title}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${
                      exam.status === 'Published' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                    }`}>
                      {exam.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium">{exam.category || 'General'}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(exam.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      </MotionItem>
    </MotionStagger>
  )
}
