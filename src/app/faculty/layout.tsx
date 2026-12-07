import { redirect } from 'next/navigation'
import dbConnect from '@/lib/mongodb'
import User from '@/models/User'
import { auth, currentUser } from '@clerk/nextjs/server'
import { getSession } from '@/lib/auth'
import FacultyPortalShell from './FacultyPortalShell'

export default async function FacultyLayout({ children }: { children: React.ReactNode }) {
  await dbConnect()

  const session = await getSession()
  let finalUserId = session?.userId
  let clerkUserId: string | null = null

  if (!finalUserId) {
    try {
      const clerkAuth = await auth()
      clerkUserId = clerkAuth.userId
    } catch {
      clerkUserId = null
    }
  }

  if (!finalUserId && clerkUserId) {
    try {
      const user = await currentUser()
      if (user?.emailAddresses?.[0]?.emailAddress) {
        const mongoUser = await User.findOne({ email: user.emailAddresses[0].emailAddress }).lean()
        if (mongoUser) {
          finalUserId = mongoUser._id.toString()
        }
      }
    } catch {
      // Ignore Clerk lookup error if unauthenticated
    }
  }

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
