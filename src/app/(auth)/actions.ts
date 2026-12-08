'use server'

import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import bcrypt from 'bcryptjs'
import { logActivity } from '@/lib/activity'
import { encrypt, decrypt } from '@/lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const STRONG_PWD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export async function register(prevState: any, formData: FormData) {
  const name = ((formData.get('name') as string) || '').trim()
  const rawEmail = ((formData.get('email') as string) || '').trim()
  const email = rawEmail.toLowerCase()
  const password = (formData.get('password') as string) || ''
  const confirmPassword = formData.get('confirmPassword') as string | null
  const role = 'student' // Only students can self-register

  if (!name || !email || !password) {
    return { error: 'All fields are required' }
  }

  if (name.length < 2) {
    return { error: 'Full name must be at least 2 characters' }
  }

  if (!EMAIL_REGEX.test(email)) {
    return { error: 'Please enter a valid email address' }
  }

  if (!STRONG_PWD_REGEX.test(password)) {
    return { error: 'Password must be at least 8 characters and include uppercase, lowercase, and a number' }
  }

  if (confirmPassword !== null && password !== confirmPassword) {
    return { error: 'Passwords do not match' }
  }

  try {
    await dbConnect()

    const existingUser = await User.findOne({
      email: { $regex: new RegExp(`^${escapeRegex(email)}$`, 'i') },
    })
    if (existingUser) {
      return { error: 'Email already in use' }
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, password: hashedPassword, role })

    const sessionData = { userId: user._id.toString(), email: user.email, role: user.role }
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    const session = await encrypt(sessionData)

    const cookieStore = await cookies()
    cookieStore.set('session', session, {
      expires,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    })

    try {
      await logActivity(user._id.toString(), 'REGISTER', `User created account as ${role}`)
    } catch (e) {
      console.error('Activity log failed:', e)
    }
  } catch (err: any) {
    console.error('[register] Error:', err)
    return { error: err?.message || 'Registration failed. Please check database connection.' }
  }

  redirect('/dashboard')
}

export async function login(prevState: any, formData: FormData) {
  const identifier = ((formData.get('identifier') as string) || '').trim()
  const password = (formData.get('password') as string) || ''
  const requestedRole = (formData.get('role') as string) || 'student'

  if (!identifier || !password) {
    return { error: 'Login ID and password are required' }
  }

  if (!['student', 'faculty', 'admin'].includes(requestedRole)) {
    return { error: 'Invalid portal role selected' }
  }

  if (requestedRole === 'student' && !EMAIL_REGEX.test(identifier)) {
    return { error: 'Please enter a valid student email address' }
  }

  if (identifier.includes('@') && !EMAIL_REGEX.test(identifier)) {
    return { error: 'Please enter a valid email address' }
  }

  let redirectUrl = '/dashboard'

  try {
    await dbConnect()

    let query: any = { role: requestedRole }
    if (identifier.includes('@')) {
      query.email = { $regex: new RegExp(`^${escapeRegex(identifier)}$`, 'i') }
    } else if (requestedRole === 'faculty') {
      query.$or = [{ facultyId: identifier }, { mobile: identifier }]
    } else if (requestedRole === 'admin') {
      query.adminId = identifier
    } else {
      query.email = { $regex: new RegExp(`^${escapeRegex(identifier)}$`, 'i') }
    }

    const user = await User.findOne(query)
    if (!user) {
      return { error: 'Invalid credentials' }
    }

    if (user.status === 'blocked') {
      return { error: 'This account has been suspended. Please contact support.' }
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return { error: 'Invalid credentials' }
    }

    if (user.role !== requestedRole) {
      return { error: `Account does not have ${requestedRole} privileges.` }
    }

    const sessionData = { userId: user._id.toString(), email: user.email, role: user.role }
    const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    const session = await encrypt(sessionData)

    const cookieStore = await cookies()
    cookieStore.set('session', session, {
      expires,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    })

    try {
      await logActivity(user._id.toString(), 'LOGIN', `User logged in as ${user.role}`)
    } catch (e) {
      console.error('Activity log failed:', e)
    }

    if (user.role === 'admin') redirectUrl = '/admin'
    if (user.role === 'faculty') redirectUrl = '/faculty'
  } catch (err: any) {
    console.error('[login] Error:', err)
    return { error: err?.message || 'Login failed. Please check database connection.' }
  }

  redirect(redirectUrl)
}

export async function clearCustomSession() {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get('session')?.value
  
  if (sessionToken) {
    try {
      const session = await decrypt(sessionToken)
      if (session?.userId) {
        await logActivity(session.userId as string, 'LOGOUT', 'User logged out manually')
      }
    } catch (error) {
      console.error('Error logging out activity:', error)
    }
  }

  cookieStore.delete('session')
}

export async function verifyResetAccount(prevState: any, formData: FormData) {
  const role = ((formData.get('role') as string) || 'student').trim()
  const identifier = ((formData.get('identifier') as string) || '').trim()

  if (!['student', 'faculty'].includes(role)) {
    return { error: 'Self-service password reset is available for Student and Faculty accounts.' }
  }

  if (!identifier) {
    return {
      error: role === 'student' ? 'Registered email address is required.' : 'Faculty ID, mobile, or email is required.',
    }
  }

  if (role === 'student' && !EMAIL_REGEX.test(identifier)) {
    return { error: 'Please enter a valid email address.' }
  }

  if (identifier.includes('@') && !EMAIL_REGEX.test(identifier)) {
    return { error: 'Please enter a valid email address.' }
  }

  try {
    await dbConnect()

    const query: any = { role }
    if (identifier.includes('@')) {
      query.email = { $regex: new RegExp(`^${escapeRegex(identifier.toLowerCase())}$`, 'i') }
    } else if (role === 'faculty') {
      query.$or = [{ facultyId: identifier }, { mobile: identifier }]
    } else {
      query.email = { $regex: new RegExp(`^${escapeRegex(identifier.toLowerCase())}$`, 'i') }
    }

    const user = await User.findOne(query).select('_id role email facultyId mobile status').lean()
    if (!user) {
      return {
        error:
          role === 'student'
            ? 'No student account found with this email address.'
            : 'No faculty account found with this Faculty ID, mobile, or email.',
      }
    }

    if (user.status === 'blocked') {
      return { error: 'This account is suspended. Please contact support.' }
    }

    const resetToken = await encrypt({
      resetUserId: user._id.toString(),
      role: user.role,
      purpose: 'password-reset',
      exp: Math.floor(Date.now() / 1000) + 10 * 60,
    })

    return {
      verified: true,
      resetToken,
      role: user.role,
      accountLabel: user.email || user.facultyId || identifier,
    }
  } catch (err: any) {
    console.error('[verifyResetAccount] Error:', err)
    return { error: err?.message || 'Unable to verify account right now.' }
  }
}

export async function updateResetPassword(prevState: any, formData: FormData) {
  const resetToken = ((formData.get('resetToken') as string) || '').trim()
  const newPassword = (formData.get('newPassword') as string) || ''
  const confirmPassword = (formData.get('confirmPassword') as string) || ''

  if (!resetToken) {
    return { error: 'Verification expired. Please verify your account again.' }
  }

  if (!newPassword || !confirmPassword) {
    return { error: 'Both password fields are required.' }
  }

  if (!STRONG_PWD_REGEX.test(newPassword)) {
    return {
      error: 'New password must be at least 8 characters and include uppercase, lowercase, and a number.',
    }
  }

  if (newPassword !== confirmPassword) {
    return { error: 'Passwords do not match.' }
  }

  try {
    const payload = await decrypt(resetToken)
    if (
      !payload ||
      payload.purpose !== 'password-reset' ||
      typeof payload.resetUserId !== 'string' ||
      (typeof payload.exp === 'number' && payload.exp < Math.floor(Date.now() / 1000))
    ) {
      return { error: 'Reset session expired. Please verify your email/ID again.' }
    }

    await dbConnect()

    const hashedPassword = await bcrypt.hash(newPassword, 10)
    const updateRes = await User.updateOne(
      { _id: payload.resetUserId },
      { $set: { password: hashedPassword, needsPasswordChange: false } }
    )

    if (updateRes.matchedCount === 0) {
      return { error: 'Account not found. Please try again.' }
    }

    try {
      await logActivity(
        payload.resetUserId,
        'PASSWORD_RESET',
        `Password updated via forgot-password (${payload.role})`
      )
    } catch (e) {
      console.error('Activity log failed:', e)
    }

    return {
      success: true,
      message: 'Your password has been updated in real time. You can now sign in with your new password.',
    }
  } catch (err: any) {
    console.error('[updateResetPassword] Error:', err)
    return { error: err?.message || 'Failed to update password. Please try again.' }
  }
}
