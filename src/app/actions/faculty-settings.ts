'use server'

import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import { revalidatePath } from 'next/cache'

export async function toggleStudentNavItem(itemName: string, disable: boolean) {
  await dbConnect()
  const session = await getSession()
  
  if (!session?.userId) return { error: 'Unauthorized' }

  const user = await User.findById(session.userId)
  if (!user || user.role !== 'faculty') return { error: 'Unauthorized' }

  // Ensure disabledStudentNavItems array exists
  if (!user.disabledStudentNavItems) {
    user.disabledStudentNavItems = []
  }

  const currentlyDisabled = user.disabledStudentNavItems.includes(itemName)

  if (disable && !currentlyDisabled) {
    user.disabledStudentNavItems.push(itemName)
  } else if (!disable && currentlyDisabled) {
    user.disabledStudentNavItems = user.disabledStudentNavItems.filter((i: string) => i !== itemName)
  }

  await user.save()
  
  // Revalidate layout/dashboard so students see changes immediately
  revalidatePath('/', 'layout')
  
  return { success: true }
}

export async function updateFacultyPreferences(preferences: any) {
  await dbConnect()
  const session = await getSession()
  
  if (!session?.userId) return { error: 'Unauthorized' }

  const user = await User.findById(session.userId)
  if (!user || user.role !== 'faculty') return { error: 'Unauthorized' }

  user.facultyPreferences = {
    ...user.facultyPreferences,
    ...preferences
  }

  await user.save()
  
  return { success: true }
}
import bcrypt from 'bcryptjs'

export async function updateFacultyProfile(data: { name: string, profilePhoto?: string, password?: string }) {
  await dbConnect()
  const session = await getSession()
  
  if (!session?.userId) return { error: 'Unauthorized' }

  const user = await User.findById(session.userId)
  if (!user) return { error: 'Unauthorized' }

  user.name = data.name || user.name
  if (data.profilePhoto !== undefined) {
    user.profilePhoto = data.profilePhoto
  }

  if (data.password && data.password.trim() !== '') {
    const salt = await bcrypt.genSalt(10)
    user.password = await bcrypt.hash(data.password, salt)
    user.needsPasswordChange = false
  }

  await user.save()
  
  revalidatePath('/faculty', 'layout')
  
  return { success: true }
}
