import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import AssistanceQuery from '@/models/AssistanceQuery'
import { redirect } from 'next/navigation'
import { LifeBuoy } from 'lucide-react'
import SupportHelpClient from './SupportHelpClient'

export default async function AdminSupportHelpPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const [user, queriesRaw, { tab }] = await Promise.all([
    User.findById(session.userId).select('role').lean(),
    AssistanceQuery.find().sort({ status: 1, createdAt: -1 }).lean(),
    searchParams,
  ])

  if (!user || user.role !== 'admin') redirect('/login')

  const queries = queriesRaw.map((q: any) => ({
    _id: q._id.toString(),
    ticketCode: q.ticketCode,
    role: q.role as 'student' | 'faculty',
    name: q.name,
    identifier: q.identifier,
    query: q.query,
    status: q.status as 'Pending' | 'Resolved',
    resolution: q.resolution || '',
    resolvedBy: q.resolvedBy || '',
    resolvedAt: q.resolvedAt ? new Date(q.resolvedAt).toISOString() : null,
    createdAt: q.createdAt ? new Date(q.createdAt).toISOString() : new Date().toISOString(),
  }))

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
          <LifeBuoy className="w-6 h-6 text-blue-600" /> Support &amp; Help Desk
        </h2>
        <p className="text-slate-500 mt-1 text-sm">
          Review and resolve account recovery and help queries from Students and Faculty using their unique 5-digit ticket ID.
        </p>
      </div>

      <SupportHelpClient
        initialQueries={queries}
        initialTab={tab === 'faculty' ? 'faculty' : 'student'}
      />
    </div>
  )
}
