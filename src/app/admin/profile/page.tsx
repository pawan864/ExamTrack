import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import { redirect } from 'next/navigation'
import { ShieldCheck, Mail, Phone, IdCard, Calendar } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function AdminProfilePage() {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const user: any = await User.findById(session.userId).lean()
  if (!user || user.role !== 'admin') redirect('/login')

  const cleanEmail = user.email?.replace(/noemail_.*/, 'No Email Provided') || 'Not Provided'

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8 text-blue-600" />
          Admin Profile
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1 text-sm sm:text-base">
          Your administrator account details and credentials.
        </p>
      </div>

      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-4 p-5 sm:p-6">
          <div className="w-16 h-16 rounded-full bg-blue-600 flex items-center justify-center text-white text-2xl font-bold shrink-0">
            {user.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div>
            <CardTitle className="text-xl font-bold text-slate-900 dark:text-white">
              {user.name}
            </CardTitle>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 mt-1 capitalize">
              {user.role}
            </span>
          </div>
        </CardHeader>
        <CardContent className="p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
              <IdCard className="w-3.5 h-3.5" /> Admin ID
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white break-all">
              {user.adminId || user._id.toString()}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
              <Mail className="w-3.5 h-3.5" /> Email Address
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white break-all">
              {cleanEmail}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
              <Phone className="w-3.5 h-3.5" /> Mobile Number
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {user.mobile || 'Not Provided'}
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5 mb-1">
              <Calendar className="w-3.5 h-3.5" /> Account Created
            </div>
            <div className="text-sm font-semibold text-slate-900 dark:text-white">
              {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active'}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
