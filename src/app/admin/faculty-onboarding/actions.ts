'use server'

import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import bcrypt from 'bcryptjs'
import { logActivity } from '@/lib/activity'

export async function createFacultyCredentials(prevState: any, formData: FormData) {
  await dbConnect()
  
  const name = formData.get('name') as string
  const mobile = formData.get('mobile') as string
  const email = formData.get('email') as string

  if (!name || !mobile) {
    return { error: 'Name and Mobile Number are required.' }
  }

  // Generate 5-digit Faculty ID
  let facultyId = ''
  let isUnique = false
  while (!isUnique) {
    facultyId = Math.floor(10000 + Math.random() * 90000).toString()
    const existing = await User.findOne({ facultyId })
    if (!existing) isUnique = true
  }

  // Generate 8-char random password
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*'
  let randomPwd = ''
  for (let i = 0; i < 8; i++) {
    randomPwd += chars.charAt(Math.floor(Math.random() * chars.length))
  }

  const hashedPassword = await bcrypt.hash(randomPwd, 10)

  try {
    const userData: any = {
      name,
      mobile,
      password: hashedPassword,
      role: 'faculty',
      facultyId,
      needsPasswordChange: true
    }
    
    if (email && email.trim() !== '') {
      userData.email = email
    } else {
      userData.email = `noemail_${Date.now()}_${Math.floor(Math.random()*10000)}@placeholder.com`
    }

    const user = await User.create(userData)
    
    // Log the creation
    await logActivity(user._id.toString(), 'SYSTEM', `Generated faculty credentials for ${name} (${facultyId})`)

    return { 
      success: true, 
      facultyId, 
      password: randomPwd,
      name
    }
  } catch (error: any) {
    console.error('Faculty Onboarding Error:', error)
    if (error.code === 11000) {
      return { error: 'A user with this email or mobile already exists.' }
    }
    return { error: error.message || 'Failed to create faculty credentials.' }
  }
}
