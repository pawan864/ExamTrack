import dbConnect from '@/lib/mongodb'
import Exam from '@/models/Exam'
import { notFound } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SyllabusTracker } from './SyllabusTracker'
import { ResultForm } from './ResultForm'
import { getSession } from '@/lib/auth'

export default async function ExamDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return null

  const rawExam = await Exam.findOne({ _id: id, userId: session.userId }).lean() as any

  if (!rawExam) {
    notFound()
  }

  const exam = JSON.parse(JSON.stringify(rawExam))

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-start">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{exam.name}</h1>
            <Badge>{exam.status}</Badge>
          </div>
          <p className="text-slate-500 mt-2">{exam.description || 'No description provided.'}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Key Dates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Exam Date</span>
                <span className="font-medium">{exam.examDate ? new Date(exam.examDate).toLocaleDateString() : 'TBD'}</span>
              </div>
              <div className="flex justify-between border-b pb-2">
                <span className="text-slate-500">Application Deadline</span>
                <span className="font-medium">{exam.applicationDeadline ? new Date(exam.applicationDeadline).toLocaleDateString() : 'TBD'}</span>
              </div>
            </CardContent>
          </Card>
          
          <ResultForm examId={exam._id.toString()} result={exam.result} />
        </div>

        <div className="md:col-span-2">
          <SyllabusTracker examId={exam._id.toString()} subjects={exam.subjects || []} />
        </div>
      </div>
    </div>
  )
}
