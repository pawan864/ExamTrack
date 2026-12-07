'use server'

import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import bcrypt from 'bcryptjs'
import { getSession } from '@/lib/auth'
import { logActivity } from '@/lib/activity'

export async function changeFacultyPassword(newPassword: string) {
  await dbConnect()
  
  const session = await getSession()
  if (!session?.userId) {
    return { error: 'Not authenticated' }
  }

  const user = await User.findById(session.userId)
  if (!user || user.role !== 'faculty') {
    return { error: 'Unauthorized' }
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10)
    user.password = hashedPassword
    user.needsPasswordChange = false
    await user.save()

    await logActivity(user._id.toString(), 'SECURITY', 'Faculty completed first-login password change')

    return { success: true }
  } catch (err) {
    return { error: 'An error occurred while updating the password' }
  }
}
