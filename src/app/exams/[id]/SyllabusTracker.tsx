'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Progress } from '@/components/ui/progress'
import { Checkbox } from '@/components/ui/checkbox'
import { addSubject, addTopic, toggleTopicStatus } from './actions'
import { Plus, ChevronDown, ChevronRight } from 'lucide-react'

type Topic = { _id: string, name: string, isCompleted: boolean }
type Subject = { _id: string, name: string, topics: Topic[] }

export function SyllabusTracker({ examId, subjects }: { examId: string, subjects: any[] }) {
  const [expandedSubject, setExpandedSubject] = useState<string | null>(subjects[0]?._id?.toString() || null)

  const totalTopics = subjects.reduce((acc, sub) => acc + (sub.topics?.length || 0), 0)
  const completedTopics = subjects.reduce((acc, sub) => acc + (sub.topics?.filter((t: any) => t.isCompleted)?.length || 0), 0)
  const progressPercent = totalTopics === 0 ? 0 : Math.round((completedTopics / totalTopics) * 100)

  return (
    <Card className="mt-6">
      <CardHeader>
        <div className="flex justify-between items-end">
          <div>
            <CardTitle>Syllabus Tracker</CardTitle>
            <p className="text-sm text-slate-500 mt-1">Track your preparation progress topic by topic.</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{progressPercent}%</div>
            <div className="text-sm text-slate-500">Completed</div>
          </div>
        </div>
        <Progress value={progressPercent} className="h-2 mt-4" />
      </CardHeader>
      <CardContent>
        
        {/* Add Subject Form */}
        <form action={(formData) => addSubject(examId, formData)} className="flex gap-2 mb-6">
          <Input name="name" placeholder="Add new subject (e.g. Mathematics)" required />
          <Button type="submit" variant="secondary">Add Subject</Button>
        </form>

        <div className="space-y-4">
          {subjects.map((subject: any) => {
            const subId = subject._id.toString()
            const isExpanded = expandedSubject === subId
            const subjectCompleted = subject.topics?.filter((t: any) => t.isCompleted)?.length || 0
            const subjectTotal = subject.topics?.length || 0
            
            return (
              <div key={subId} className="border rounded-lg overflow-hidden">
                <div 
                  className="bg-slate-50 dark:bg-slate-900 p-4 flex justify-between items-center cursor-pointer hover:bg-slate-100 transition-colors"
                  onClick={() => setExpandedSubject(isExpanded ? null : subId)}
                >
                  <div className="flex items-center gap-2 font-medium">
                    {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    {subject.name}
                  </div>
                  <div className="text-sm text-slate-500">
                    {subjectCompleted} / {subjectTotal} topics
                  </div>
                </div>

                {isExpanded && (
                  <div className="p-4 bg-white dark:bg-slate-950 border-t">
                    <ul className="space-y-3 mb-4">
                      {subject.topics?.map((topic: any) => {
                        const topId = topic._id.toString()
                        return (
                        <li key={topId} className="flex items-center gap-3">
                          <Checkbox 
                            id={topId} 
                            checked={topic.isCompleted} 
                            onCheckedChange={(checked) => toggleTopicStatus(topId, checked === true, examId)}
                          />
                          <label 
                            htmlFor={topId} 
                            className={`text-sm leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 ${topic.isCompleted ? 'line-through text-slate-400' : ''}`}
                          >
                            {topic.name}
                          </label>
                        </li>
                      )})}
                      {subject.topics.length === 0 && (
                        <li className="text-sm text-slate-500 italic">No topics added yet.</li>
                      )}
                    </ul>

                    {/* Add Topic Form */}
                    <form action={(formData) => addTopic(subject.id, examId, formData)} className="flex gap-2 mt-2">
                      <Input name="name" placeholder="Add a topic..." required className="h-8 text-sm" />
                      <Button type="submit" size="sm" variant="ghost">
                        <Plus className="w-4 h-4 mr-1" /> Add
                      </Button>
                    </form>
                  </div>
                )}
              </div>
            )
          })}
        </div>

      </CardContent>
    </Card>
  )
}
