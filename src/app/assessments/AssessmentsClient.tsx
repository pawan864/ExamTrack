"use client"

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { FileText, Clock, Play, CheckCircle2 } from 'lucide-react'

export default function AssessmentsClient({ assessments, submissions }: { assessments: any[], submissions: any[] }) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const hasFuture = assessments.some(
      (a: any) => a.scheduledFor && new Date(a.scheduledFor).getTime() > Date.now()
    )
    if (!hasFuture) return
    const interval = setInterval(() => setNow(Date.now()), 15000)
    return () => clearInterval(interval)
  }, [assessments])

  const submissionMap = new Map()
  submissions.forEach(sub => {
    submissionMap.set(sub.assessmentId.toString(), sub)
  })

  if (assessments.length === 0) {
    return (
      <div className="text-center py-20 border-2 border-dashed rounded-lg border-slate-200 dark:border-slate-800">
        <div className="mx-auto w-12 h-12 bg-slate-100 dark:bg-slate-900 rounded-full flex items-center justify-center mb-4">
          <FileText className="w-6 h-6 text-slate-400" />
        </div>
        <h3 className="text-lg font-medium text-slate-900 dark:text-slate-100">No assessments available</h3>
        <p className="text-slate-500 mt-1 mb-4">Check back later when your educators publish new exams.</p>
      </div>
    )
  }

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {assessments.map((a: any) => {
        const sub = submissionMap.get(a._id.toString())
        const isCompleted = sub?.status === 'Submitted'
        const isInProgress = sub?.status === 'In Progress'
        
        let buttonLabel = 'Start Assessment'
        let isButtonDisabled = false
        let buttonColor = 'bg-indigo-600 hover:bg-indigo-700 text-white'
        let scheduledTime = a.scheduledFor ? new Date(a.scheduledFor).getTime() : 0
        let isFuture = scheduledTime > now

        if (isCompleted) {
          buttonLabel = 'Completed'
          isButtonDisabled = true
          buttonColor = 'bg-green-600 dark:bg-green-700 text-white opacity-80 cursor-not-allowed'
        } else if (isInProgress) {
          buttonLabel = 'Resume'
          buttonColor = 'bg-orange-500 hover:bg-orange-600 text-white shadow-orange-500/20 shadow-lg'
        } else if (isFuture) {
          buttonLabel = `Starts: ${new Date(a.scheduledFor).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}`
          isButtonDisabled = true
          buttonColor = 'bg-slate-300 dark:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-not-allowed border border-slate-200 dark:border-slate-700'
        }

        return (
          <Card key={a._id.toString()} className={`transition-all border-slate-200 dark:border-slate-800 ${!isButtonDisabled && 'hover:shadow-md'}`}>
            <CardHeader className="pb-4">
              <CardTitle className="text-xl flex justify-between items-start">
                <span>{a.title}</span>
                <span className="text-xs font-semibold px-2 py-1 bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 rounded-full">{a.category || 'General'}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 mb-6">
                <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
                  <Clock className="w-4 h-4 mr-2" /> {a.durationMinutes} Minutes
                </div>
                <div className="flex items-center text-sm text-slate-500 dark:text-slate-400">
                  <FileText className="w-4 h-4 mr-2" /> {a.questions?.length || 0} Questions
                </div>
              </div>
              {isButtonDisabled ? (
                <Button disabled className={`w-full ${buttonColor} group`}>
                  {isCompleted ? <CheckCircle2 className="w-4 h-4 mr-2" /> : <Clock className="w-4 h-4 mr-2" />} 
                  {buttonLabel}
                </Button>
              ) : (
                <Link href={`/assessments/${a._id.toString()}/take`}>
                  <Button className={`w-full ${buttonColor} group`}>
                    <Play className="w-4 h-4 mr-2 fill-current group-hover:scale-110 transition-transform" /> {buttonLabel}
                  </Button>
                </Link>
              )}
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
