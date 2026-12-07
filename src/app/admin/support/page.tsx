import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import Ticket from '@/models/Ticket'
import { redirect } from 'next/navigation'
import AdminSupportClient from './AdminSupportClient'
import { Ticket as TicketIcon } from 'lucide-react'

export default async function AdminSupportPage() {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const user = await User.findById(session.userId).lean()
  if (!user || user.role !== 'admin') redirect('/login')

  const rawTickets = await Ticket.find()
    .populate('creatorId', 'name')
    .sort({ status: 1, updatedAt: -1 })
    .lean()

  const tickets = rawTickets.map((t: any) => ({
    ...t,
    _id: t._id.toString(),
    creatorId: t.creatorId ? t.creatorId._id.toString() : 'Unknown',
    creatorName: t.creatorId ? t.creatorId.name : 'Unknown User',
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
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            <TicketIcon className="w-6 h-6 text-indigo-500" /> Support Tickets
          </h2>
          <p className="text-slate-500 mt-1">Manage and respond to support queries from faculty and users.</p>
        </div>
      </div>

      <AdminSupportClient initialTickets={tickets} userId={session.userId} />
    </div>
  )
}
