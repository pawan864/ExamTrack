import { getSession } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import dbConnect from '@/lib/mongodb'
import MockTest from '@/models/MockTest'
import { TestPlayerClient } from './TestPlayerClient'
import mongoose from 'mongoose'

export default async function MockTestPlayerPage({ params }: { params: Promise<{ id: string }> | { id: string } }) {
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const resolvedParams = await params
  const id = resolvedParams.id

  if (!mongoose.Types.ObjectId.isValid(id)) {
    notFound()
  }

  await dbConnect()

  const test = await MockTest.findOne({ _id: id, userId: session.userId }).lean()
  
  if (!test) {
    console.error(`404 Error: MockTest not found. ID: ${id}, UserId: ${session.userId}`)
    notFound()
  }
  
  // Fetch user name
  const User = (await import('@/models/User')).default
  const user = await User.findById(session.userId).lean()
  const userName = user?.name || session.email?.split('@')[0] || 'Student'

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <TestPlayerClient test={JSON.parse(JSON.stringify(test))} userName={userName} />
    </div>
  )
}
