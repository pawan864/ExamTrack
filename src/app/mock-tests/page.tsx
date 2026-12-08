import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import dbConnect from '@/lib/mongodb'
import MockTest from '@/models/MockTest'
import { MockTestsClient } from './MockTestsClient'

export default async function MockTestsPage({
  searchParams,
}: {
  searchParams: Promise<{ filter?: string }>
}) {
  const session = await getSession()
  if (!session?.userId) redirect('/login')
  const { filter } = await searchParams

  await dbConnect()

  const tests = await MockTest.find({ userId: session.userId }).sort({ createdAt: -1 }).lean()
  const validFilter =
    filter === 'upcoming' || filter === 'pending' || filter === 'completed' ? filter : 'all'

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <MockTestsClient initialTests={JSON.parse(JSON.stringify(tests))} initialFilter={validFilter} />
    </div>
  )
}
