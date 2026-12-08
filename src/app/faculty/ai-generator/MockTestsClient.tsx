'use client'

import { useState, useEffect } from 'react'
import { FileText, Plus, File, Loader2, Play, Trash2, CheckCircle2, Clock, Calendar, CalendarClock, ListFilter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { saveGeneratedTest, deleteMockTest } from './actions'
import { useRouter } from 'next/navigation'
import { updateUrlQuery } from '@/lib/url-state'

export function MockTestsClient({
  initialTests,
  initialFilter = 'all',
}: {
  initialTests: any[]
  initialFilter?: 'all' | 'upcoming' | 'pending' | 'completed'
}) {
  const [tests, setTests] = useState(initialTests)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isGenerating, setIsGenerating] = useState(false)
  const [inProgressTests, setInProgressTests] = useState<Record<string, boolean>>({})
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'pending' | 'completed'>(initialFilter)

  const switchFilter = (next: 'all' | 'upcoming' | 'pending' | 'completed') => {
    setFilter(next)
    updateUrlQuery({ filter: next === 'all' ? null : next })
  }
  
  const [scheduleMode, setScheduleMode] = useState<'today' | 'custom'>('today')
  const [scheduleDate, setScheduleDate] = useState('')
  const [scheduleHour, setScheduleHour] = useState('10')
  const [scheduleMinute, setScheduleMinute] = useState('00')
  const [scheduleAmPm, setScheduleAmPm] = useState<'AM' | 'PM'>('AM')
  
  const [now, setNow] = useState(Date.now())
  
  const router = useRouter()

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    // Check local storage for any tests that are currently in progress
    const checkProgress = () => {
      const progressMap: Record<string, boolean> = {}
      tests.forEach(test => {
        if (test.status !== 'completed' && localStorage.getItem(`mockTest_${test._id}`)) {
          progressMap[test._id] = true
        }
      })
      setInProgressTests(progressMap)
    }
    checkProgress()
  }, [tests])

  const handleGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsGenerating(true)
    const formData = new FormData(e.currentTarget)
    const topic = formData.get('topic') as string
    
    try {
      const res = await fetch('/api/generate-test', {
        method: 'POST',
        body: formData
      })
      const data = await res.json()
      
      if (!res.ok) throw new Error(data.error || 'Failed to generate test')

      let scheduledAt: Date | undefined = undefined
      
      const isToday = scheduleMode === 'today'
      const dateString = isToday ? new Date().toISOString().split('T')[0] : scheduleDate
      
      if (dateString) {
        let hr = parseInt(scheduleHour)
        if (scheduleAmPm === 'PM' && hr !== 12) hr += 12
        if (scheduleAmPm === 'AM' && hr === 12) hr = 0
        
        scheduledAt = new Date(`${dateString}T${hr.toString().padStart(2, '0')}:${scheduleMinute}:00`)
      }

      const testId = await saveGeneratedTest(
        topic ? `Mock Test: ${topic}` : 'PDF Generated Mock Test', 
        topic, 
        data.questions,
        scheduledAt
      )
      
      const newTest = {
        _id: testId,
        title: topic ? `Mock Test: ${topic}` : 'PDF Generated Mock Test',
        topic: topic,
        questions: data.questions,
        status: 'pending',
        scheduledAt: scheduledAt?.toISOString(),
        createdAt: new Date().toISOString()
      }
      
      setTests([newTest, ...tests])
      setIsModalOpen(false)
      
    } catch (err: any) {
      alert(err.message || 'Generation failed')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation()
    if (!confirm('Delete this mock test?')) return
    setTests(tests.filter(t => t._id !== id))
    await deleteMockTest(id)
  }

  const filteredTests = tests.filter(test => {
    if (filter === 'all') return true
    if (filter === 'completed') return test.status === 'completed'
    
    // Calculate if test is today/past or future
    const testDate = new Date(test.scheduledAt || test.createdAt)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    
    const testDay = new Date(testDate)
    testDay.setHours(0, 0, 0, 0)
    
    const isFuture = testDay.getTime() > today.getTime()

    if (filter === 'upcoming') {
      return test.status === 'pending' && isFuture && !inProgressTests[test._id]
    }
    if (filter === 'pending') {
      return test.status === 'pending' && (!isFuture || inProgressTests[test._id])
    }
    return true
  })

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">AI Mock Tests</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">Generate strict fullscreen exams from your notes.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} className="gap-2 bg-indigo-600 hover:bg-indigo-700 text-white">
          <Plus className="w-4 h-4" /> Generate New Test
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-slate-200 dark:border-slate-800 pb-4">
        <Button variant={filter === 'all' ? 'default' : 'ghost'} onClick={() => switchFilter('all')} className={`rounded-full h-8 px-4 text-xs font-bold ${filter === 'all' ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : ''}`}>
          <ListFilter className="w-3.5 h-3.5 mr-2" /> All
        </Button>
        <Button variant={filter === 'upcoming' ? 'default' : 'ghost'} onClick={() => switchFilter('upcoming')} className={`rounded-full h-8 px-4 text-xs font-bold ${filter === 'upcoming' ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : ''}`}>
          <CalendarClock className="w-3.5 h-3.5 mr-2" /> Upcoming Test
        </Button>
        <Button variant={filter === 'pending' ? 'default' : 'ghost'} onClick={() => switchFilter('pending')} className={`rounded-full h-8 px-4 text-xs font-bold ${filter === 'pending' ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : ''}`}>
          <Clock className="w-3.5 h-3.5 mr-2" /> Pending
        </Button>
        <Button variant={filter === 'completed' ? 'default' : 'ghost'} onClick={() => switchFilter('completed')} className={`rounded-full h-8 px-4 text-xs font-bold ${filter === 'completed' ? 'bg-indigo-600 hover:bg-indigo-700 text-white' : ''}`}>
          <CheckCircle2 className="w-3.5 h-3.5 mr-2" /> Completed
        </Button>
      </div>

      {tests.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/20 text-slate-500">
          <FileText className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p>You haven't generated any mock tests yet.</p>
        </div>
      ) : filteredTests.length === 0 ? (
        <div className="text-center py-20 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/20 text-slate-500">
          <ListFilter className="w-12 h-12 mx-auto text-slate-300 mb-4" />
          <p>No tests found matching the selected filter.</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTests.map(test => {
            let isLocked = false
            let countdownText = ""

            if (test.status === 'pending' && test.scheduledAt) {
              const scheduledTime = new Date(test.scheduledAt).getTime()
              const timeUntilStart = scheduledTime - now

              if (timeUntilStart > 30 * 60 * 1000) {
                isLocked = true
                const days = Math.floor(timeUntilStart / (1000 * 60 * 60 * 24))
                const hours = Math.floor((timeUntilStart % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
                const minutes = Math.floor((timeUntilStart % (1000 * 60 * 60)) / (1000 * 60))
                const seconds = Math.floor((timeUntilStart % (1000 * 60)) / 1000)

                if (days > 0) countdownText = `Unlocks in ${days}d ${hours}h ${minutes}m`
                else if (hours > 0) countdownText = `Unlocks in ${hours}h ${minutes}m ${seconds}s`
                else countdownText = `Unlocks in ${minutes}m ${seconds}s`
              }
            }

            return (
            <div 
              key={test._id} 
              onClick={() => { if (!isLocked) router.push(`/faculty/ai-generator/${test._id}`) }}
              className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 ${isLocked ? 'opacity-80' : 'cursor-pointer hover:border-indigo-400 dark:hover:border-indigo-500 hover:shadow-md transition-all'} group relative flex flex-col`}
            >
              <button 
                onClick={(e) => handleDelete(e, test._id)}
                className="absolute top-4 right-4 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-1"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              <div className="flex items-center gap-3 mb-4">
                <div className={`p-3 rounded-lg ${test.status === 'completed' ? 'bg-green-100 text-green-600 dark:bg-green-900/30' : (isLocked ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400' : 'bg-indigo-100 text-indigo-600 dark:bg-indigo-900/30')}`}>
                  {test.status === 'completed' ? <CheckCircle2 className="w-6 h-6" /> : (isLocked ? <Clock className="w-6 h-6" /> : <FileText className="w-6 h-6" />)}
                </div>
                <div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1 pr-6" title={test.title}>{test.title}</h3>
                  <div className="flex flex-wrap items-center gap-2 mt-2">
                    <span className="text-[10px] font-semibold px-2 py-1 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 flex items-center gap-1">
                      <FileText className="w-3 h-3" /> {test.questions?.length || 0} Qs
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-1 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {test.questions?.length || 0} min
                    </span>
                    <span className="text-[10px] font-semibold px-2 py-1 rounded bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {test.status === 'completed' ? (
                        `Completed: ${new Date(test.updatedAt || test.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`
                      ) : test.scheduledAt ? (
                        `Scheduled: ${new Date(test.scheduledAt).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true })}`
                      ) : (
                        new Date(test.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                      )}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center">
                {test.status === 'completed' ? (
                  <div>
                    <span className="text-xs text-slate-500 block">Score</span>
                    <span className="font-bold text-green-600 text-lg">{test.score} / {test.totalScore}</span>
                  </div>
                ) : (
                  <span className={`text-sm font-medium px-3 py-1 rounded-full ${isLocked ? 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' : 'text-amber-600 bg-amber-50 dark:bg-amber-900/20'}`}>
                    {isLocked ? 'Scheduled' : 'Pending'}
                  </span>
                )}
                
                {test.status === 'completed' ? (
                  <>
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="gap-2 bg-green-50 hover:bg-green-100 text-green-700 border-green-200 dark:bg-green-900/20 dark:hover:bg-green-900/40 dark:border-green-800 dark:text-green-400"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Completed
                    </Button>
                    <Button 
                      size="sm"
                      variant="outline"
                      className="gap-2 border-indigo-200 text-indigo-700 hover:bg-indigo-50 dark:border-indigo-900 dark:text-indigo-400 dark:hover:bg-indigo-900/30"
                      onClick={(e) => {
                        e.stopPropagation()
                        router.push(`/faculty/ai-generator/${test._id}`)
                      }}
                    >
                      View Details &rarr;
                    </Button>
                  </>
                ) : (
                  <Button 
                    size="sm" 
                    variant={isLocked ? "outline" : (inProgressTests[test._id] ? "default" : "outline")}
                    disabled={isLocked}
                    className={isLocked ? "gap-2 bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-700 cursor-not-allowed" : (inProgressTests[test._id] ? "gap-2 bg-indigo-600 hover:bg-indigo-700 text-white shadow-md" : "gap-2")}
                    onClick={(e) => {
                      e.stopPropagation()
                      if (!isLocked) router.push(`/faculty/ai-generator/${test._id}`)
                    }}
                  >
                    {isLocked ? (
                      <span className="flex items-center gap-2"><Clock className="w-4 h-4" /> {countdownText}</span>
                    ) : (
                      <span className="flex items-center gap-2"><Play className="w-4 h-4 fill-current" /> {inProgressTests[test._id] ? 'Resume' : 'Start'}</span>
                    )}
                  </Button>
                )}
              </div>
            </div>
          )})}
        </div>
      )}

      {/* Generation Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-2xl w-full max-w-lg p-6 shadow-xl border border-slate-200 dark:border-slate-800">
            <h2 className="text-xl font-bold mb-6">Generate AI Mock Test</h2>
            <form onSubmit={handleGenerate}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Topic / Syllabus to cover</label>
                <input 
                  type="text" 
                  name="topic" 
                  placeholder="e.g. Newton's Laws of Motion" 
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">OR Upload PDF Notes</label>
                <input 
                  type="file" 
                  name="file" 
                  accept="application/pdf"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2" 
                />
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-1">Number of Questions</label>
                <select name="numQuestions" className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none">
                  <option value="5">5 Questions (Quick Quiz)</option>
                  <option value="10">10 Questions (Standard)</option>
                  <option value="20">20 Questions (Full Test)</option>
                </select>
              </div>

              <div className="mb-6 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                <label className="block text-sm font-bold mb-3">Schedule Test</label>
                
                <div className="flex gap-4 mb-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={scheduleMode === 'today'} onChange={() => setScheduleMode('today')} className="text-indigo-600 focus:ring-indigo-600" />
                    <span className="text-sm">Today</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" checked={scheduleMode === 'custom'} onChange={() => setScheduleMode('custom')} className="text-indigo-600 focus:ring-indigo-600" />
                    <span className="text-sm">Custom Date</span>
                  </label>
                </div>
                
                {scheduleMode === 'custom' && (
                  <div className="mb-3 relative">
                    <Calendar className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                    <input 
                      type="date" 
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-10 pr-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none dark:[color-scheme:dark]"
                      required
                    />
                  </div>
                )}
                
                <div className="flex gap-2">
                  <select 
                    value={scheduleHour} 
                    onChange={(e) => setScheduleHour(e.target.value)}
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    {Array.from({length: 12}, (_, i) => i + 1).map(h => (
                      <option key={h} value={h}>{h}</option>
                    ))}
                  </select>
                  <span className="self-center font-bold">:</span>
                  <select 
                    value={scheduleMinute} 
                    onChange={(e) => setScheduleMinute(e.target.value)}
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="00">00</option>
                    <option value="15">15</option>
                    <option value="30">30</option>
                    <option value="45">45</option>
                  </select>
                  <select 
                    value={scheduleAmPm} 
                    onChange={(e) => setScheduleAmPm(e.target.value as 'AM'|'PM')}
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="AM">AM</option>
                    <option value="PM">PM</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)} disabled={isGenerating}>Cancel</Button>
                <Button type="submit" disabled={isGenerating} className="bg-indigo-600 hover:bg-indigo-700 text-white min-w-[140px]">
                  {isGenerating ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Generating...</> : 'Generate Test'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
