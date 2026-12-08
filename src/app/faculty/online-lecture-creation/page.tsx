import dbConnect from '@/lib/mongodb'
import LecturePractice from '@/models/LecturePractice'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import OnlineLectureClient from './OnlineLectureClient'

export default async function OnlineLectureCreationPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; play?: string }>
}) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const { tab, play } = await searchParams

  const [practices, faculty] = await Promise.all([
    LecturePractice.find({ facultyId: session.userId }).sort({ createdAt: -1 }).lean(),
    User.findById(session.userId).lean(),
  ])

  const myStudents = await User.find({
    role: 'student',
    $or: [
      { section: { $in: faculty?.sectionsTaught || [] } },
      { batch: { $in: faculty?.batchesTaught || [] } },
    ],
  })
    .select('name studentId section batch email')
    .lean()

  return (
    <OnlineLectureClient
      initialPractices={JSON.parse(JSON.stringify(practices))}
      myStudents={JSON.parse(JSON.stringify(myStudents))}
      faculty={JSON.parse(JSON.stringify(faculty))}
      initialTab={tab === 'ai' ? 'ai' : 'manage'}
      initialPlayId={play || null}
    />
  )
}
