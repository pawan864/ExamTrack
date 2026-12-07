import { redirect } from 'next/navigation'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import FacultyPortalShell from './FacultyPortalShell'

export default async function FacultyLayout({ children }: { children: React.ReactNode }) {
  await dbConnect()

  const session = await getSession()
  const finalUserId = session?.userId

  if (!finalUserId) {
    redirect('/login')
  }

  const mongoUser = await User.findById(finalUserId).lean()
  // @ts-ignore
  if (!mongoUser || mongoUser.role !== 'faculty') {
    if (mongoUser?.role === 'admin') redirect('/admin')
    else redirect('/dashboard')
  }

  return (
    <FacultyPortalShell user={JSON.parse(JSON.stringify(mongoUser))}>
      {children}
    </FacultyPortalShell>
  )
}
