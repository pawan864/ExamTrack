import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import Activity from '@/models/Activity'
import Exam from '@/models/Exam'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, BookOpen, UserCheck, FileText, ArrowUp, ChevronDown } from 'lucide-react'
import Announcement from '@/models/Announcement'
import { AnnouncementsWidget } from '@/components/dashboard/AnnouncementsWidget'
import { MotionStagger, MotionItem } from '@/components/MotionPrimitives'

export default async function AdminDashboardPage() {
  await dbConnect()

  // Fetch true dynamic counts
  const totalUsers = await User.countDocuments()
  const totalExams = await Exam.countDocuments()
  const totalActivities = await Activity.countDocuments()
  const activeStudents = await User.countDocuments({ role: 'student', status: { $ne: 'blocked' } })

  // Fetch recent users for the table
  const recentUsers = await User.find().sort({ createdAt: -1 }).limit(5).lean()

  // Fetch recent announcements
  const announcements = await Announcement.find().sort({ createdAt: -1 }).limit(5).lean()

  const formattedDate = new Date().toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })

  return (
    <MotionStagger className="space-y-6 pb-12 max-w-[1400px] mx-auto text-slate-800 dark:text-slate-200">
      
      {/* Header Section */}
      <MotionItem>
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-2">
        <div>
          <h2 className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-800 dark:text-white leading-tight">
            Dashboard
          </h2>
          <p className="text-[15px] font-normal text-[#6b7280] dark:text-slate-400 mt-1">Overview of your LMS platform</p>
        </div>
        <div className="text-[14px] font-medium text-[#6b7280] dark:text-slate-400 pb-1">
          {formattedDate}
        </div>
      </div>
      </MotionItem>

      {/* 4 Stat Cards */}
      <MotionItem>
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        
        <Card className="bg-white dark:bg-slate-900 border-[#e5e7eb] dark:border-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] rounded-xl">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-[52px] h-[52px] rounded-full bg-[#eff6ff] dark:bg-blue-900/20 flex items-center justify-center shrink-0">
                <Users className="w-6 h-6 text-[#3b82f6]" />
              </div>
              <div>
                <p className="text-[15px] font-medium text-[#6b7280] dark:text-slate-400">Total Users</p>
                <h3 className="text-[28px] font-bold text-slate-800 dark:text-white mt-1 leading-none">{totalUsers}</h3>
                <p className="text-[13px] font-semibold text-[#10b981] flex items-center mt-3">
                  <ArrowUp className="w-3 h-3 mr-1" /> 12% <span className="text-[#9ca3af] font-normal ml-1.5">from last month</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-[#e5e7eb] dark:border-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] rounded-xl">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-[52px] h-[52px] rounded-full bg-[#ecfdf5] dark:bg-emerald-900/20 flex items-center justify-center shrink-0">
                <BookOpen className="w-6 h-6 text-[#10b981]" />
              </div>
              <div>
                <p className="text-[15px] font-medium text-[#6b7280] dark:text-slate-400">Total Courses</p>
                <h3 className="text-[28px] font-bold text-slate-800 dark:text-white mt-1 leading-none">{totalExams}</h3>
                <p className="text-[13px] font-semibold text-[#10b981] flex items-center mt-3">
                  <ArrowUp className="w-3 h-3 mr-1" /> 8% <span className="text-[#9ca3af] font-normal ml-1.5">from last month</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-[#e5e7eb] dark:border-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] rounded-xl">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-[52px] h-[52px] rounded-full bg-[#f5f3ff] dark:bg-purple-900/20 flex items-center justify-center shrink-0">
                <UserCheck className="w-6 h-6 text-[#8b5cf6]" />
              </div>
              <div>
                <p className="text-[15px] font-medium text-[#6b7280] dark:text-slate-400">Total Enrollments</p>
                <h3 className="text-[28px] font-bold text-slate-800 dark:text-white mt-1 leading-none">{totalActivities}</h3>
                <p className="text-[13px] font-semibold text-[#10b981] flex items-center mt-3">
                  <ArrowUp className="w-3 h-3 mr-1" /> 15% <span className="text-[#9ca3af] font-normal ml-1.5">from last month</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-[#e5e7eb] dark:border-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] rounded-xl">
          <CardContent className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-[52px] h-[52px] rounded-full bg-[#fff7ed] dark:bg-orange-900/20 flex items-center justify-center shrink-0">
                <FileText className="w-6 h-6 text-[#f97316]" />
              </div>
              <div>
                <p className="text-[15px] font-medium text-[#6b7280] dark:text-slate-400">Completed Courses</p>
                <h3 className="text-[28px] font-bold text-slate-800 dark:text-white mt-1 leading-none">{activeStudents}</h3>
                <p className="text-[13px] font-semibold text-[#10b981] flex items-center mt-3">
                  <ArrowUp className="w-3 h-3 mr-1" /> 20% <span className="text-[#9ca3af] font-normal ml-1.5">from last month</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
      </MotionItem>

      {/* Middle Section: Charts */}
      <MotionItem>
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Line Chart Mock */}
        <Card className="bg-white dark:bg-slate-900 border-[#e5e7eb] dark:border-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] rounded-xl col-span-1 lg:col-span-2">
          <CardHeader className="flex flex-wrap flex-row items-center justify-between gap-2 pb-6 pt-5">
            <CardTitle className="text-[16px] font-semibold text-slate-800 dark:text-white">Enrollment Overview</CardTitle>
            <div className="px-3 py-1.5 border border-[#e5e7eb] dark:border-slate-700 rounded-lg text-[13px] font-medium text-[#6b7280] dark:text-slate-300 flex items-center gap-2 cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800">
              Last 6 Months <ChevronDown className="w-4 h-4" />
            </div>
          </CardHeader>
          <CardContent className="pl-10 sm:pl-12 pr-4 sm:pr-6 pb-8">
            {/* CSS-only line chart mockup matching the image */}
            <div className="h-56 sm:h-64 relative w-full border-b border-l border-[#e5e7eb] dark:border-slate-700">
              {/* Grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                {[1000, 800, 600, 400, 200, 0].map((val, i) => (
                  <div key={i} className="flex items-center w-full h-0 border-t border-slate-100 dark:border-slate-800/50">
                    <span className="absolute -left-10 text-[11px] font-medium text-[#9ca3af] w-8 text-right bg-white dark:bg-slate-900">{val === 0 ? '0' : val}</span>
                  </div>
                ))}
              </div>
              
              {/* SVG Line Chart Match */}
              <svg className="absolute inset-0 h-full w-full" preserveAspectRatio="none" viewBox="0 0 100 100">
                {/* Area fill */}
                <polygon points="0,100 0,60 16,50 33,55 50,40 66,33 83,25 100,20 100,100" fill="#eff6ff" className="dark:fill-blue-900/20" />
                {/* Line */}
                <polyline points="0,60 16,50 33,55 50,40 66,33 83,25 100,20" fill="none" stroke="#3b82f6" strokeWidth="2" vectorEffect="non-scaling-stroke" />
                {/* Dots */}
                {[
                  {x: 0, y: 60}, {x: 16, y: 50}, {x: 33, y: 55}, {x: 50, y: 40}, 
                  {x: 66, y: 33}, {x: 83, y: 25}, {x: 100, y: 20}
                ].map((pt, i) => (
                  <circle key={i} cx={pt.x} cy={pt.y} r="1.5" fill="#3b82f6" stroke="white" strokeWidth="0.5" vectorEffect="non-scaling-stroke" />
                ))}
              </svg>

              {/* X Axis labels */}
              <div className="absolute -bottom-7 left-0 right-0 flex justify-between text-[12px] font-medium text-[#9ca3af]">
                <span>Jan</span><span>Feb</span><span>Mar</span><span>Apr</span><span>May</span><span>Jun</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Donut Chart Mock */}
        <Card className="bg-white dark:bg-slate-900 border-[#e5e7eb] dark:border-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] rounded-xl">
          <CardHeader className="pb-6 pt-5">
            <CardTitle className="text-[16px] font-semibold text-slate-800 dark:text-white">Course Categories</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center">
            {/* CSS Conic Gradient Donut */}
            <div className="relative w-44 h-44 rounded-full mb-8" 
                 style={{
                   background: 'conic-gradient(#3b82f6 0% 37%, #10b981 37% 54%, #8b5cf6 54% 69%, #f97316 69% 81%, #94a3b8 81% 100%)'
                 }}>
              {/* Inner white circle for donut effect */}
              <div className="absolute inset-0 m-auto w-28 h-28 bg-white dark:bg-slate-900 rounded-full flex flex-col items-center justify-center">
                <span className="text-[26px] font-bold text-slate-800 dark:text-white leading-none">48</span>
                <span className="text-[11px] font-medium text-[#6b7280] mt-1">Total Courses</span>
              </div>
            </div>

            {/* Legend */}
            <div className="w-full space-y-3.5">
              {[
                { label: 'Programming', value: '18 (37%)', color: 'bg-[#3b82f6]' },
                { label: 'Business', value: '8 (17%)', color: 'bg-[#10b981]' },
                { label: 'Design', value: '7 (15%)', color: 'bg-[#8b5cf6]' },
                { label: 'Marketing', value: '6 (12%)', color: 'bg-[#f97316]' },
                { label: 'Others', value: '9 (19%)', color: 'bg-[#94a3b8]' },
              ].map((item, i) => (
                <div key={i} className="flex justify-between items-center text-[13px]">
                  <div className="flex items-center gap-2.5">
                    <span className={`w-2 h-2 rounded-full ${item.color}`}></span>
                    <span className="text-slate-800 dark:text-slate-200 font-medium">{item.label}</span>
                  </div>
                  <span className="font-normal text-[#6b7280]">{item.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      </MotionItem>

      {/* Bottom Tables */}
      <MotionItem>
      <div className="grid gap-6 grid-cols-1 lg:grid-cols-2 mt-4">
        {/* Recent Users */}
        <Card className="bg-white dark:bg-slate-900 border-[#e5e7eb] dark:border-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-4 pt-5">
            <CardTitle className="text-[16px] font-semibold text-slate-800 dark:text-white">Recent Users</CardTitle>
            <span className="text-[13px] font-medium text-[#3b82f6] cursor-pointer">View All</span>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full min-w-[540px] text-[13px] text-left">
              <thead className="text-slate-800 dark:text-slate-200 font-semibold border-b border-t border-[#f3f4f6] dark:border-slate-800/50 bg-[#fafafa] dark:bg-slate-800/40">
                <tr>
                  <th className="px-6 py-3 font-semibold">Name</th>
                  <th className="px-6 py-3 font-semibold">Email</th>
                  <th className="px-6 py-3 font-semibold">Role</th>
                  <th className="px-6 py-3 font-semibold">Joined On</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3f4f6] dark:divide-slate-800/50">
                {recentUsers.map((u: any, i: number) => (
                  <tr key={i} className="hover:bg-[#f8fafc] dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-3.5 flex items-center gap-3">
                      <div className="w-[30px] h-[30px] rounded-full bg-[#eff6ff] dark:bg-blue-900/50 flex items-center justify-center text-[#3b82f6] font-semibold text-sm">
                        {u.name.charAt(0)}
                      </div>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{u.name}</span>
                    </td>
                    <td className="px-6 py-3.5 text-[#6b7280] font-normal">{u.email}</td>
                    <td className="px-6 py-3.5 text-[#6b7280] font-normal capitalize">{u.role}</td>
                    <td className="px-6 py-3.5 text-[#6b7280] font-normal">
                      {new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric'})}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>

        {/* Latest Courses (Mock Data to match image exactly) */}
        <Card className="bg-white dark:bg-slate-900 border-[#e5e7eb] dark:border-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] rounded-xl">
          <CardHeader className="flex flex-row items-center justify-between pb-4 pt-5">
            <CardTitle className="text-[16px] font-semibold text-slate-800 dark:text-white">Latest Courses</CardTitle>
            <span className="text-[13px] font-medium text-[#3b82f6] cursor-pointer">View All</span>
          </CardHeader>
          <CardContent className="p-0 overflow-x-auto">
            <table className="w-full min-w-[540px] text-[13px] text-left">
              <thead className="text-slate-800 dark:text-slate-200 font-semibold border-b border-t border-[#f3f4f6] dark:border-slate-800/50 bg-[#fafafa] dark:bg-slate-800/40">
                <tr>
                  <th className="px-6 py-3 font-semibold">Course Title</th>
                  <th className="px-6 py-3 font-semibold">Instructor</th>
                  <th className="px-6 py-3 font-semibold">Enrolled</th>
                  <th className="px-6 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3f4f6] dark:divide-slate-800/50">
                {[
                  { icon: 'python', title: 'Introduction to Python', instructor: 'John Smith', enroll: 245, status: 'Published' },
                  { icon: 'web', title: 'Web Development Basics', instructor: 'Emily Carter', enroll: 189, status: 'Published' },
                  { icon: 'design', title: 'Graphic Design Fundamentals', instructor: 'David Lee', enroll: 132, status: 'Published' },
                  { icon: 'marketing', title: 'Digital Marketing 101', instructor: 'Sarah Johnson', enroll: 98, status: 'Published' },
                  { icon: 'data', title: 'Data Science Essentials', instructor: 'Michael Brown', enroll: 76, status: 'Draft' },
                ].map((c, i) => (
                  <tr key={i} className="hover:bg-[#f8fafc] dark:hover:bg-slate-800/50 transition-colors">
                    <td className="px-6 py-3 flex items-center gap-3">
                      <div className={`w-[30px] h-[30px] rounded-lg flex items-center justify-center text-white font-semibold text-sm ${
                        c.icon === 'python' ? 'bg-[#eab308]' :
                        c.icon === 'web' ? 'bg-[#6366f1]' :
                        c.icon === 'design' ? 'bg-[#a855f7]' :
                        c.icon === 'marketing' ? 'bg-[#f43f5e]' : 'bg-[#3b82f6]'
                      }`}>
                        {c.title.charAt(0)}
                      </div>
                      <span className="font-medium text-slate-800 dark:text-slate-200">{c.title}</span>
                    </td>
                    <td className="px-6 py-3 text-[#6b7280] font-normal">{c.instructor}</td>
                    <td className="px-6 py-3 text-[#6b7280] font-normal">{c.enroll}</td>
                    <td className="px-6 py-3 text-right">
                      {c.status === 'Published' ? (
                        <span className="px-2.5 py-1 bg-[#ecfdf5] dark:bg-emerald-950/60 text-[#10b981] dark:text-emerald-300 rounded-full text-[11px] font-semibold uppercase tracking-wide">Published</span>
                      ) : (
                        <span className="px-2.5 py-1 bg-[#f1f5f9] dark:bg-slate-800 text-[#64748b] dark:text-slate-300 rounded-full text-[11px] font-semibold uppercase tracking-wide">Draft</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
      </div>
      </MotionItem>

      <MotionItem>
      <div className="mt-6 min-h-[360px] lg:h-[400px]">
        {/* @ts-ignore */}
        <AnnouncementsWidget announcements={announcements} role="admin" />
      </div>
      </MotionItem>

    </MotionStagger>
  )
}
