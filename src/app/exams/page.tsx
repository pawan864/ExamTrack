import dbConnect from '@/lib/mongodb'
import Exam from '@/models/Exam'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Plus, Calendar, Settings } from 'lucide-react'
import Link from 'next/link'
import { getSession } from '@/lib/auth'

export default async function ExamsPage() {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) return null

  const exams = await Exam.find({ userId: session.userId }).sort({ createdAt: -1 }).lean()

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Exams</h1>
          <p className="text-slate-500 mt-1">Manage all your exams in one place.</p>
        </div>
        <Link href="/exams/new" className={buttonVariants()}>
          <Plus className="w-4 h-4 mr-2" />
          Add Exam
        </Link>
      </div>

      {exams.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed rounded-lg border-slate-200">
          <div className="mx-auto w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-4">
            <Calendar className="w-6 h-6 text-slate-400" />
          </div>
          <h3 className="text-lg font-medium text-slate-900">No exams added yet</h3>
          <p className="text-slate-500 mt-1 mb-4">Get started by adding your first exam to track.</p>
          <Link href="/exams/new" className={buttonVariants()}>
            Add Your First Exam
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {exams.map((exam: any) => (
            <Card key={exam._id.toString()} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg leading-tight">{exam.name}</CardTitle>
                    <CardDescription className="mt-1">{exam.category}</CardDescription>
                  </div>
                  <Badge variant={
                    exam.status === 'PREPARING' ? 'default' :
                    exam.status === 'UPCOMING' ? 'secondary' :
                    exam.status === 'PASSED' ? 'outline' : 'outline'
                  }>
                    {exam.status}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-slate-500 space-y-2">
                  <div className="flex justify-between">
                    <span>Exam Date:</span>
                    <span className="font-medium text-slate-900">
                      {exam.examDate ? new Date(exam.examDate).toLocaleDateString() : 'TBD'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Deadline:</span>
                    <span className="font-medium text-slate-900">
                      {exam.applicationDeadline ? new Date(exam.applicationDeadline).toLocaleDateString() : 'TBD'}
                    </span>
                  </div>
                </div>
                
                <div className="mt-4 pt-4 border-t flex gap-2">
                  <Link href={`/exams/${exam._id.toString()}`} className={buttonVariants({ variant: "outline", className: "w-full" })}>
                    Details
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
