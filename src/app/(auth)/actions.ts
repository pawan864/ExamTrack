'use server'

import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import bcrypt from 'bcryptjs'
import { logActivity } from '@/lib/activity'
import { encrypt, decrypt } from '@/lib/auth'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export async function register(prevState: any, formData: FormData) {
  const name = formData.get('name') as string
  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const role = 'student' // Only students can self-register

  if (!name || !email || !password) {
    return { error: 'All fields are required' }
  }

  try {
    await dbConnect()

    const existingUser = await User.findOne({ email })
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
  const identifier = formData.get('identifier') as string
  const password = formData.get('password') as string
  const requestedRole = (formData.get('role') as string) || 'student'

  if (!identifier || !password) {
    return { error: 'Login ID and password are required' }
  }

  let redirectUrl = '/dashboard'

  try {
    await dbConnect()

    let query: any = { role: requestedRole }
    if (identifier.includes('@')) {
      query.email = identifier
    } else if (requestedRole === 'faculty') {
      query.$or = [{ facultyId: identifier }, { mobile: identifier }]
    } else if (requestedRole === 'admin') {
      query.adminId = identifier
    } else {
      query.email = identifier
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
