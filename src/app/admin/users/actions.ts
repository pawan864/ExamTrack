'use server'

import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function toggleUserBlockStatus(userId: string, currentStatus: string) {
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await dbConnect()
  const admin = await User.findById(session.userId)
  if (!admin || admin.role !== 'admin') throw new Error('Unauthorized')

  if (userId === admin._id.toString()) throw new Error('Cannot block yourself')

  const newStatus = currentStatus === 'blocked' ? 'active' : 'blocked'
  await User.findByIdAndUpdate(userId, { status: newStatus })
  
  revalidatePath('/admin/users')
}

export async function deleteUser(userId: string) {
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await dbConnect()
  const admin = await User.findById(session.userId)
  if (!admin || admin.role !== 'admin') throw new Error('Unauthorized')

  if (userId === admin._id.toString()) throw new Error('Cannot delete yourself')

  await User.findByIdAndDelete(userId)
  
  revalidatePath('/admin/users')
}

export async function updateUserRole(userId: string, newRole: string) {
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await dbConnect()
  const admin = await User.findById(session.userId)
  if (!admin || admin.role !== 'admin') throw new Error('Unauthorized')

  if (userId === admin._id.toString() && newRole !== 'admin') throw new Error('Cannot demote yourself')

  await User.findByIdAndUpdate(userId, { role: newRole })
  
  revalidatePath('/admin/users')
}

export async function updateStudentProfile(userId: string, data: any) {
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await dbConnect()
  const admin = await User.findById(session.userId)
  if (!admin || admin.role !== 'admin') throw new Error('Unauthorized')

  await User.findByIdAndUpdate(userId, {
    name: data.name,
    mobile: data.mobile,
    feesStatus: data.feesStatus,
    feesAmount: data.feesAmount,
    section: data.section,
    assignedFacultyId: data.assignedFacultyId || null
  })

  revalidatePath('/admin/users')
}
