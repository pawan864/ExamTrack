import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import { redirect } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Users, Mail, Phone, BookOpen, GraduationCap, ArrowRight } from 'lucide-react'
import Link from 'next/link'

export default async function FacultyStudentsPage() {
  await dbConnect()
  const session = await getSession()
  if (!session || session.role !== 'faculty') redirect('/login')

  const faculty = await User.findById(session.userId).lean()
  if (!faculty) redirect('/login')

  // Find students whose section or batch matches the faculty's assigned sections/batches
  const query: any = { role: 'student' }
  const orConditions = []
  
  if (faculty.sectionsTaught?.length > 0) {
    orConditions.push({ section: { $in: faculty.sectionsTaught } })
  }
  if (faculty.batchesTaught?.length > 0) {
    orConditions.push({ batch: { $in: faculty.batchesTaught } })
  }
  
  if (orConditions.length > 0) {
    query.$or = orConditions
  } else {
    // If faculty has no assigned sections/batches, they see no students
    query._id = null 
  }

  const students = await User.find(query).sort({ name: 1 }).lean()

  return (
    <div className="max-w-[1200px] mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <Users className="w-8 h-8 text-emerald-600" />
          My Allocated Students
        </h1>
        <p className="text-slate-500 mt-2 text-lg">
          Manage and track the performance of students specifically assigned to your section by the administration.
        </p>
      </div>

      {students.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-12 text-center shadow-sm">
          <div className="w-20 h-20 bg-slate-50 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <GraduationCap className="w-10 h-10 text-slate-400" />
          </div>
          <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">No Students Allocated</h3>
          <p className="text-slate-500 mt-2 max-w-md mx-auto">
            You do not currently have any students assigned to you. The administrator must allocate students to your section from the Admin Portal.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {students.map((student: any) => (
            <Card key={student._id.toString()} className="hover:shadow-md transition-all border-slate-200 dark:border-slate-800 overflow-hidden group">
              <CardHeader className="pb-4 bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800/50">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 flex items-center justify-center font-bold text-lg">
                      {student.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <CardTitle className="text-lg text-slate-800 dark:text-slate-100">{student.name}</CardTitle>
                      <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1 uppercase tracking-wider">
                        Section: {student.section || 'Unassigned'}
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                  <Users className="w-4 h-4 text-slate-400 shrink-0" />
                  <span className="truncate font-mono">{student.studentId || 'NO-ID'}</span>
                </div>
                {student.mobile && (
                  <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-300">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                    <span>{student.mobile}</span>
                  </div>
                )}
                
                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800">
                  <Link href={`/faculty/grading?student=${student._id.toString()}`}>
                    <button className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/20 dark:hover:bg-emerald-900/40 py-2 rounded-md transition-colors">
                      <BookOpen className="w-4 h-4" />
                      View Performance & Grades
                    </button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
