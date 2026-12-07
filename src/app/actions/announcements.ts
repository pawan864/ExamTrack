'use server'

import dbConnect from '@/lib/mongodb'
import Announcement from '@/models/Announcement'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import { revalidatePath } from 'next/cache'

export async function createAnnouncement(formData: FormData) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return { error: 'Unauthorized' }

  const user = await User.findById(session.userId).lean()
  if (!user) return { error: 'User not found' }

  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const targetAudience = formData.get('targetAudience') as string
  const priority = formData.get('priority') as string
  
  if (!title || !content) return { error: 'Title and content are required' }

  const announcementData: any = {
    title,
    content,
    targetAudience: targetAudience || 'all',
    priority: priority || 'normal',
    createdBy: user._id,
    authorName: user.name,
    authorRole: user.role
  }

  // If faculty creates it, bind it to their assigned students
  if (user.role === 'faculty') {
    announcementData.targetAudience = 'section'
    announcementData.facultyId = user._id
  }

  await Announcement.create(announcementData)

  revalidatePath('/dashboard')
  revalidatePath('/admin')
  revalidatePath('/faculty')
  revalidatePath('/admin/announcements')
  revalidatePath('/faculty/announcements')

  return { success: true }
}

export async function deleteAnnouncement(id: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return { error: 'Unauthorized' }

  const user = await User.findById(session.userId).lean()
  
  const announcement = await Announcement.findById(id)
  if (!announcement) return { error: 'Not found' }

  // Only admin or the creator can delete
  if (user.role !== 'admin' && announcement.createdBy.toString() !== session.userId) {
    return { error: 'Unauthorized' }
  }

  await Announcement.findByIdAndDelete(id)

  revalidatePath('/dashboard')
  revalidatePath('/admin')
  revalidatePath('/faculty')
  revalidatePath('/admin/announcements')
  revalidatePath('/faculty/announcements')

  return { success: true }
}
