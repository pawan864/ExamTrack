import dbConnect from '@/lib/mongodb'
import LecturePractice from '@/models/LecturePractice'
import LectureNote from '@/models/LectureNote'
import User from '@/models/User'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import OnlineLectureClient from './OnlineLectureClient'

export default async function OnlineLectureCreationPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; play?: string; playLecture?: string }>
}) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const { tab, play, playLecture } = await searchParams

  const [practices, lectureNotes, faculty] = await Promise.all([
    LecturePractice.find({ facultyId: session.userId }).sort({ createdAt: -1 }).lean(),
    LectureNote.find({ facultyId: session.userId }).sort({ createdAt: -1 }).lean(),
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
      initialLectureNotes={JSON.parse(JSON.stringify(lectureNotes))}
      myStudents={JSON.parse(JSON.stringify(myStudents))}
      faculty={JSON.parse(JSON.stringify(faculty))}
      initialTab={tab === 'ai' ? 'ai' : tab === 'lecture' ? 'lecture' : 'manage'}
      initialPlayId={play || null}
      initialPlayLectureId={playLecture || null}
    />
  )
}
