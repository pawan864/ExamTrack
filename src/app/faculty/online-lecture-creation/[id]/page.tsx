import dbConnect from '@/lib/mongodb'
import LecturePractice from '@/models/LecturePractice'
import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import LectureBuilderClient from './LectureBuilderClient'

export default async function LectureBuilderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>
  searchParams: Promise<{ play?: string }>
}) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const [{ id }, { play }] = await Promise.all([params, searchParams])
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    redirect('/faculty/online-lecture-creation')
  }

  const practice = await LecturePractice.findOne({ _id: id, facultyId: session.userId }).lean()
  if (!practice) redirect('/faculty/online-lecture-creation')

  return (
    <LectureBuilderClient
      practice={JSON.parse(JSON.stringify(practice))}
      initialShowPlatform={play === '1'}
    />
  )
}
