import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import Ticket from '@/models/Ticket'
import { redirect } from 'next/navigation'
import SupportClient from './SupportClient'
import { LifeBuoy } from 'lucide-react'

export default async function SupportQueriesPage() {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const user = await User.findById(session.userId).lean()
  if (!user || user.role !== 'faculty') redirect('/login')

  const rawTickets = await Ticket.find({ creatorId: session.userId })
    .sort({ updatedAt: -1 })
    .lean()

  const tickets = rawTickets.map((t: any) => ({
    ...t,
    _id: t._id.toString(),
    creatorId: t.creatorId.toString(),
    createdAt: t.createdAt.toISOString(),
    updatedAt: t.updatedAt.toISOString(),
    messages: t.messages.map((m: any) => ({
      ...m,
      _id: m._id.toString(),
      senderId: m.senderId.toString(),
      createdAt: m.createdAt.toISOString()
    }))
  }))

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <LifeBuoy className="w-8 h-8 text-indigo-600" />
          Support & Queries
        </h1>
        <p className="text-slate-500 mt-2 text-lg max-w-2xl">
          Get help from the administration team. Open a ticket to report issues or ask questions.
        </p>
      </div>

      <SupportClient initialTickets={tickets} userId={session.userId} />
    </div>
  )
}
