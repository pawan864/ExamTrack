'use server'

import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import SectionMessage from '@/models/SectionMessage'
import { revalidatePath } from 'next/cache'

export async function sendSectionMessage(facultyId: string, section: string, content: string, senderRole: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return { error: 'Unauthorized' }

  const user = await User.findById(session.userId).lean()
  if (!user) return { error: 'User not found' }

  // Basic authorization
  if (senderRole === 'faculty' && user.role !== 'faculty') return { error: 'Unauthorized' }
  if (senderRole === 'student' && user.assignedFacultyId?.toString() !== facultyId) return { error: 'Unauthorized' }

  await SectionMessage.create({
    section,
    facultyId,
    senderId: user._id,
    senderName: user.name,
    senderRole: user.role,
    content
  })

  if (senderRole === 'faculty') {
    revalidatePath('/faculty/doubts')
  } else {
    revalidatePath('/doubts')
  }
  
  return { success: true }
}
