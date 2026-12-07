import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import AllocationClient from './AllocationClient'

export const dynamic = 'force-dynamic'

export default async function AllocationPage() {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const user = await User.findById(session.userId).lean()
  if (!user || user.role !== 'admin') redirect('/dashboard')

  const faculties = await User.find({ role: 'faculty' }).lean()
  const students = await User.find({ role: 'student' }).lean()

  // Serialize IDs
  const serializedFaculties = JSON.parse(JSON.stringify(faculties))
  const serializedStudents = JSON.parse(JSON.stringify(students))

  return (
    <div className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Batch & Section Allocation</h1>
        <p className="text-slate-500 mt-2">Allocate sections and batches to students and faculty members.</p>
      </div>

      <AllocationClient initialFaculties={serializedFaculties} initialStudents={serializedStudents} />
    </div>
  )
}
