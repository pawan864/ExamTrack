'use server'

import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import Ticket from '@/models/Ticket'
import { revalidatePath } from 'next/cache'

export async function createTicket(formData: FormData) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return { error: 'Unauthorized' }

  const user = await User.findById(session.userId).lean()
  if (!user) return { error: 'User not found' }

  const subject = formData.get('subject') as string
  const content = formData.get('content') as string
  const priority = formData.get('priority') as string
  const imageUrl = formData.get('imageUrl') as string

  if (!subject || !content) return { error: 'Subject and content are required' }

  const newTicket = await Ticket.create({
    subject,
    creatorId: user._id,
    priority: priority || 'Medium',
    status: 'Open',
    messages: [{
      senderId: user._id,
      senderName: user.name,
      senderRole: user.role,
      content,
      imageUrl: imageUrl || undefined
    }]
  })

  revalidatePath('/faculty/support-queries')
  revalidatePath('/admin/support')
  
  return { success: true, ticketId: newTicket._id.toString() }
}

export async function addMessageToTicket(ticketId: string, formData: FormData) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return { error: 'Unauthorized' }

  const user = await User.findById(session.userId).lean()
  if (!user) return { error: 'User not found' }

  const content = formData.get('content') as string
  const imageUrl = formData.get('imageUrl') as string

  if (!content) return { error: 'Content is required' }

  const ticket = await Ticket.findById(ticketId)
  if (!ticket) return { error: 'Ticket not found' }

  // Ensure only creator or admin can reply
  if (user.role !== 'admin' && ticket.creatorId.toString() !== session.userId) {
    return { error: 'Unauthorized' }
  }

  ticket.messages.push({
    senderId: user._id,
    senderName: user.name,
    senderRole: user.role,
    content,
    imageUrl: imageUrl || undefined
  })
  
  // Auto update status if admin replies
  if (user.role === 'admin' && ticket.status === 'Open') {
    ticket.status = 'In Progress'
  }

  await ticket.save()

  revalidatePath('/faculty/support-queries')
  revalidatePath('/admin/support')
  revalidatePath(`/admin/support/${ticketId}`)
  
  return { success: true }
}

export async function resolveTicket(ticketId: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return { error: 'Unauthorized' }

  const user = await User.findById(session.userId).lean()
  if (!user) return { error: 'User not found' }

  const ticket = await Ticket.findById(ticketId)
  if (!ticket) return { error: 'Ticket not found' }

  if (user.role !== 'admin' && ticket.creatorId.toString() !== session.userId) {
    return { error: 'Unauthorized' }
  }

  ticket.status = 'Resolved'
  await ticket.save()

  revalidatePath('/faculty/support-queries')
  revalidatePath('/admin/support')
  
  return { success: true }
}
