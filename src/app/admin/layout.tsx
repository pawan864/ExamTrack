import { redirect } from 'next/navigation'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import AdminPortalShell from './AdminPortalShell'

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await dbConnect()

  const session = await getSession()
  const finalUserId = session?.userId

  if (!finalUserId) {
    redirect('/login')
  }

  const mongoUser = await User.findById(finalUserId).lean()
  // @ts-ignore
  if (!mongoUser || mongoUser.role !== 'admin') {
    redirect('/dashboard') // Unauthorized
  }

  return (
    <AdminPortalShell user={JSON.parse(JSON.stringify(mongoUser))}>
      {children}
    </AdminPortalShell>
  )
}
