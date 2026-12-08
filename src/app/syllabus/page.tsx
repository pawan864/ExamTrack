import dbConnect from '@/lib/mongodb'
import Syllabus from '@/models/Syllabus'
import { getSession } from '@/lib/auth'
import { SyllabusClient } from './SyllabusClient'

export default async function SyllabusPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return null
  const { tab } = await searchParams

  const syllabiRaw = await Syllabus.find({ userId: session.userId }).sort({ createdAt: -1 }).lean()
  const syllabi = JSON.parse(JSON.stringify(syllabiRaw))

  return (
    <SyllabusClient
      initialSyllabi={syllabi}
      initialTab={tab === 'pending' || tab === 'completed' ? tab : 'full'}
    />
  )
}
