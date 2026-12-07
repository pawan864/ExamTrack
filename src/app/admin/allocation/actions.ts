'use server'

import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

async function getAdminId() {
  const session = await getSession()
  return session?.userId
}

export async function allocateFaculty(facultyId: string, sections: string[], batches: string[], subjects: string[] = []) {
  try {
    console.log('[allocateFaculty] called with:', { facultyId, sections, batches, subjects })
    await dbConnect()
    const finalUserId = await getAdminId()
    console.log('[allocateFaculty] finalUserId:', finalUserId)
    if (!finalUserId) return { error: 'Unauthorized (No user ID found)' }

    const admin = await User.findById(finalUserId)
    console.log('[allocateFaculty] admin role:', admin?.role)
    if (admin?.role !== 'admin') return { error: 'Unauthorized (Not an admin)' }

    const updated = await User.findByIdAndUpdate(facultyId, {
      $set: {
        sectionsTaught: sections,
        batchesTaught: batches,
        subjectsTaught: subjects
      }
    }, { returnDocument: 'after' })

    console.log('[allocateFaculty] updated:', updated?.sectionsTaught)
    if (!updated) return { error: 'Faculty not found in database' }
    revalidatePath('/admin/allocation')
    return { success: true }
  } catch (err: any) {
    console.error('[allocateFaculty] FATAL ERROR:', err)
    return { error: 'Server Error: ' + err.message }
  }
}

export async function allocateStudent(studentId: string, section: string, batch: string) {
  try {
    console.log('[allocateStudent] called with:', { studentId, section, batch })
    await dbConnect()
    const finalUserId = await getAdminId()
    if (!finalUserId) return { error: 'Unauthorized (No user ID found)' }

    const admin = await User.findById(finalUserId)
    if (admin?.role !== 'admin') return { error: 'Unauthorized (Not an admin)' }

    const updated = await User.findByIdAndUpdate(studentId, {
      $set: {
        section,
        batch
      }
    }, { returnDocument: 'after' })

    if (!updated) return { error: 'Student not found in database' }
    revalidatePath('/admin/allocation')
    return { success: true }
  } catch (err: any) {
    console.error('[allocateStudent] FATAL ERROR:', err)
    return { error: 'Server Error: ' + err.message }
  }
}
