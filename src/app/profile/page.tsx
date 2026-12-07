import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import { auth, currentUser } from '@clerk/nextjs/server'
import User from '@/models/User'
import { redirect } from 'next/navigation'
import { User as UserIcon, Mail, Phone, Layers, GraduationCap, CreditCard, IdCard } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function StudentProfilePage() {
  await dbConnect()

  const session = await getSession()
  let userId = session?.userId

  if (!userId) {
    try {
      const clerkAuth = await auth()
      if (clerkAuth.userId) {
        const clerkUser = await currentUser()
        const email = clerkUser?.emailAddresses?.[0]?.emailAddress
        if (email) {
          const found = await User.findOne({ email }).lean()
          if (found) userId = found._id.toString()
        }
      }
    } catch {
      // Ignore Clerk lookup failure
    }
  }

  if (!userId) redirect('/login')

  const user: any = await User.findById(userId).lean()
  if (!user) redirect('/login')

  let assignedFacultyName = 'Not Assigned'
  if (user.assignedFacultyId) {
    const faculty: any = await User.findById(user.assignedFacultyId).lean()
    if (faculty?.name) assignedFacultyName = faculty.name
  }

  const cleanEmail = user.email?.replace(/noemail_.*/, 'No Email Provided') || 'Not Provided'

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <UserIcon className="w-7 h-7 sm:w-8 sm:h-8 text-indigo-600 dark:text-indigo-400" />
          Student Profile
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm sm:text-base">
          Your personal, batch, section, and enrollment details.
        </p>
      </div>

      <Card className="bg-white dark:bg-slate-950 border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-4 p-5 sm:p-6">
          <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
            {user.name?.charAt(0)?.toUpperCase() || 'S'}
          </div>
          <div>
            <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
              {user.name}
            </CardTitle>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300 mt-1 capitalize">
              {user.role || 'student'}
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
              <Mail className="w-3.5 h-3.5" /> Email Address
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white break-all">
              {cleanEmail}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
              <Phone className="w-3.5 h-3.5" /> Mobile Number
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {user.mobile || 'Not Provided'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
              <Layers className="w-3.5 h-3.5" /> Section
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {user.section || 'Not Assigned'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
              <GraduationCap className="w-3.5 h-3.5" /> Batch
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {user.batch || 'Not Assigned'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
              <IdCard className="w-3.5 h-3.5" /> Assigned Faculty
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {assignedFacultyName}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
              <CreditCard className="w-3.5 h-3.5" /> Fees Status
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white capitalize">
              {user.feesStatus || 'Pending'}
              {typeof user.feesAmount === 'number' && user.feesAmount > 0 ? ` (₹${user.feesAmount})` : ''}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
