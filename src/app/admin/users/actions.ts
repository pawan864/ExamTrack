'use server'

import bcrypt from 'bcryptjs'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function parseCsvList(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean)
  }
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean)
  }
  return []
}

function serializeAdminUser(u: any) {
  return {
    _id: u._id.toString(),
    name: u.name || '',
    email: u.email || '',
    mobile: u.mobile || '',
    role: u.role || 'student',
    originalRole: u.originalRole || u.role || 'student',
    status: u.status || 'active',
    needsPasswordChange: Boolean(u.needsPasswordChange),
    profilePhoto: u.profilePhoto || '',
    studentId: u.studentId || '',
    facultyId: u.facultyId || '',
    adminId: u.adminId || '',
    feesStatus: u.feesStatus || 'Pending',
    feesAmount: typeof u.feesAmount === 'number' ? u.feesAmount : 0,
    section: u.section || '',
    batch: u.batch || '',
    assignedFacultyId: u.assignedFacultyId ? u.assignedFacultyId.toString() : '',
    sectionsTaught: Array.isArray(u.sectionsTaught) ? u.sectionsTaught : [],
    batchesTaught: Array.isArray(u.batchesTaught) ? u.batchesTaught : [],
    subjectsTaught: Array.isArray(u.subjectsTaught) ? u.subjectsTaught : [],
    facultyPreferences: {
      strictProctoring: Boolean(u.facultyPreferences?.strictProctoring),
      maxTabSwitches:
        typeof u.facultyPreferences?.maxTabSwitches === 'number'
          ? u.facultyPreferences.maxTabSwitches
          : 3,
      showResultsImmediately: u.facultyPreferences?.showResultsImmediately ?? true,
      allowDirectMessaging: u.facultyPreferences?.allowDirectMessaging ?? true,
    },
    createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : new Date().toISOString(),
    updatedAt: u.updatedAt ? new Date(u.updatedAt).toISOString() : new Date().toISOString(),
  }
}

async function requireAdmin() {
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await dbConnect()
  const admin = await User.findById(session.userId).select('_id role').lean()
  if (!admin || admin.role !== 'admin') throw new Error('Unauthorized')
  return admin._id.toString()
}

export async function toggleUserBlockStatus(userId: string, currentStatus: string) {
  const adminId = await requireAdmin()
  if (userId === adminId) throw new Error('Cannot block yourself')

  const newStatus = currentStatus === 'blocked' ? 'active' : 'blocked'
  await User.findByIdAndUpdate(userId, { status: newStatus })

  revalidatePath('/admin/users')
}

export async function deleteUser(userId: string) {
  const adminId = await requireAdmin()
  if (userId === adminId) throw new Error('Cannot delete yourself')

  await User.findByIdAndDelete(userId)

  revalidatePath('/admin/users')
}

export async function updateUserRole(userId: string, newRole: string) {
  const adminId = await requireAdmin()
  if (userId === adminId && newRole !== 'admin') throw new Error('Cannot demote yourself')

  const existing = await User.findById(userId).select('role originalRole').lean()
  if (!existing) throw new Error('User not found')

  const originalRole = existing.originalRole || existing.role
  await User.findByIdAndUpdate(userId, {
    $set: {
      role: newRole,
      originalRole,
    },
  })

  revalidatePath('/admin/users')
}

export async function updateStudentProfile(userId: string, data: any) {
  await requireAdmin()

  await User.findByIdAndUpdate(userId, {
    name: data.name,
    mobile: data.mobile,
    feesStatus: data.feesStatus,
    feesAmount: data.feesAmount,
    section: data.section,
    assignedFacultyId: data.assignedFacultyId || null,
  })

  revalidatePath('/admin/users')
}

export async function updateCompleteUserProfile(userId: string, data: any) {
  try {
    const currentAdminId = await requireAdmin()
    const existing = await User.findById(userId)
    if (!existing) {
      return { error: 'User not found.' }
    }

    const name = String(data.name || '').trim()
    if (name.length < 2) {
      return { error: 'Full name must be at least 2 characters.' }
    }

    const nextRole = String(data.role || existing.role).trim()
    if (!['student', 'faculty', 'admin'].includes(nextRole)) {
      return { error: 'Invalid role.' }
    }
    if (userId === currentAdminId && nextRole !== 'admin') {
      return { error: 'You cannot remove your own admin role.' }
    }

    const nextStatus = String(data.status || existing.status || 'active').trim()
    if (!['active', 'blocked'].includes(nextStatus)) {
      return { error: 'Invalid account status.' }
    }
    if (userId === currentAdminId && nextStatus === 'blocked') {
      return { error: 'You cannot block your own account.' }
    }

    const rawEmail = String(data.email || '').trim().toLowerCase()
    if (rawEmail && !EMAIL_REGEX.test(rawEmail)) {
      return { error: 'Please enter a valid email address.' }
    }

    if (rawEmail) {
      const emailConflict = await User.findOne({
        _id: { $ne: userId },
        email: { $regex: new RegExp(`^${escapeRegex(rawEmail)}$`, 'i') },
      })
        .select('_id')
        .lean()
      if (emailConflict) {
        return { error: 'This email address is already used by another account.' }
      }
    }

    const studentId = String(data.studentId || '').trim()
    const facultyId = String(data.facultyId || '').trim()
    const adminId = String(data.adminId || '').trim()

    if (studentId) {
      const dup = await User.findOne({ _id: { $ne: userId }, studentId }).select('_id').lean()
      if (dup) return { error: `Student ID "${studentId}" is already assigned to another user.` }
    }
    if (facultyId) {
      const dup = await User.findOne({ _id: { $ne: userId }, facultyId }).select('_id').lean()
      if (dup) return { error: `Faculty ID "${facultyId}" is already assigned to another user.` }
    }
    if (adminId) {
      const dup = await User.findOne({ _id: { $ne: userId }, adminId }).select('_id').lean()
      if (dup) return { error: `Admin ID "${adminId}" is already assigned to another user.` }
    }

    const setFields: Record<string, unknown> = {
      name,
      role: nextRole,
      originalRole: existing.originalRole || existing.role,
      status: nextStatus,
      mobile: String(data.mobile || '').trim(),
      profilePhoto: String(data.profilePhoto || '').trim(),
      needsPasswordChange: Boolean(data.needsPasswordChange),
      section: String(data.section || '').trim(),
      batch: String(data.batch || '').trim(),
      feesStatus: ['Paid', 'Pending', 'Overdue'].includes(data.feesStatus)
        ? data.feesStatus
        : existing.feesStatus || 'Pending',
      feesAmount: Number.isFinite(Number(data.feesAmount)) ? Number(data.feesAmount) : 0,
      assignedFacultyId: data.assignedFacultyId ? String(data.assignedFacultyId) : null,
      sectionsTaught: parseCsvList(data.sectionsTaught),
      batchesTaught: parseCsvList(data.batchesTaught),
      subjectsTaught: parseCsvList(data.subjectsTaught),
      facultyPreferences: {
        strictProctoring: Boolean(data.strictProctoring),
        maxTabSwitches: Math.max(1, Number(data.maxTabSwitches) || 3),
        showResultsImmediately: data.showResultsImmediately !== false,
        allowDirectMessaging: data.allowDirectMessaging !== false,
      },
    }

    const unsetFields: Record<string, 1> = {}

    if (rawEmail) setFields.email = rawEmail
    else unsetFields.email = 1

    if (studentId) setFields.studentId = studentId
    else if (nextRole === 'student' && !existing.studentId) {
      setFields.studentId = 'STU' + Math.floor(100000 + Math.random() * 900000).toString()
    } else if (!studentId && existing.studentId) {
      unsetFields.studentId = 1
    }

    if (facultyId) setFields.facultyId = facultyId
    else if (nextRole === 'faculty' && !existing.facultyId) {
      setFields.facultyId = 'FAC' + Math.floor(1000 + Math.random() * 9000).toString()
    } else if (!facultyId && existing.facultyId) {
      unsetFields.facultyId = 1
    }

    if (adminId) setFields.adminId = adminId
    else if (!adminId && existing.adminId) unsetFields.adminId = 1

    const newPassword = typeof data.newPassword === 'string' ? data.newPassword : ''
    if (newPassword.length > 0) {
      if (newPassword.length < 6) {
        return { error: 'New password must be at least 6 characters.' }
      }
      setFields.password = await bcrypt.hash(newPassword, 10)
    }

    const updateDoc: Record<string, unknown> = { $set: setFields }
    if (Object.keys(unsetFields).length > 0) {
      updateDoc.$unset = unsetFields
    }

    const updated = await User.findByIdAndUpdate(userId, updateDoc, { new: true }).lean()
    if (!updated) return { error: 'Failed to update user.' }

    revalidatePath('/admin/users')
    revalidatePath('/admin/student-management')
    revalidatePath('/admin/faculty-onboarding')
    revalidatePath('/admin/allocation')

    return {
      success: true,
      user: serializeAdminUser(updated),
    }
  } catch (err: any) {
    console.error('[updateCompleteUserProfile] Error:', err)
    return { error: err?.message || 'Failed to update user profile.' }
  }
}

export async function createUserByAdmin(data: any) {
  try {
    await requireAdmin()

    const name = String(data.name || '').trim()
    const email = String(data.email || '').trim().toLowerCase()
    const mobile = String(data.mobile || '').trim()
    const password = String(data.password || '')
    const role = String(data.role || 'student').trim()

    if (name.length < 2) return { error: 'Full name must be at least 2 characters.' }
    if (!['student', 'faculty', 'admin'].includes(role)) return { error: 'Invalid role.' }
    if (!email && !mobile && role !== 'faculty' && role !== 'admin') {
      return { error: 'Email is required for student accounts.' }
    }
    if (email && !EMAIL_REGEX.test(email)) {
      return { error: 'Please enter a valid email address.' }
    }
    if (password.length < 6) {
      return { error: 'Password must be at least 6 characters.' }
    }

    if (email) {
      const conflict = await User.findOne({
        email: { $regex: new RegExp(`^${escapeRegex(email)}$`, 'i') },
      })
        .select('_id')
        .lean()
      if (conflict) return { error: 'An account with this email already exists.' }
    }

    const hashedPassword = await bcrypt.hash(password, 10)
    const created = await User.create({
      name,
      ...(email ? { email } : {}),
      ...(mobile ? { mobile } : {}),
      password: hashedPassword,
      role,
      originalRole: role,
      status: 'active',
      section: String(data.section || '').trim(),
      batch: String(data.batch || '').trim(),
      sectionsTaught: parseCsvList(data.sectionsTaught),
      batchesTaught: parseCsvList(data.batchesTaught),
      subjectsTaught: parseCsvList(data.subjectsTaught),
      ...(data.facultyId?.trim() ? { facultyId: String(data.facultyId).trim() } : {}),
      ...(data.studentId?.trim() ? { studentId: String(data.studentId).trim() } : {}),
      ...(data.adminId?.trim() ? { adminId: String(data.adminId).trim() } : {}),
    })

    revalidatePath('/admin/users')
    return {
      success: true,
      user: serializeAdminUser(created.toObject()),
    }
  } catch (err: any) {
    console.error('[createUserByAdmin] Error:', err)
    return { error: err?.message || 'Failed to create user.' }
  }
}
