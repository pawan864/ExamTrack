'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Edit, Trash2, Power, PowerOff, FileText, CheckCircle, BrainCircuit, Sparkles, Filter, Search, Calendar, FileSpreadsheet, Loader2, Play } from 'lucide-react'
import { createAssessment, toggleAssessmentStatus, deleteAssessment, createAIAssessment } from './actions'
import { useRouter } from 'next/navigation'
import * as XLSX from 'xlsx'
import { updateUrlQuery } from '@/lib/url-state'

export default function FacultyExamsClient({ 
  initialExams, 
  submissions = [],
  myStudents = [],
  faculty = null,
  initialTab = 'manage',
}: { 
  initialExams: any[], 
  submissions?: any[],
  myStudents?: any[],
  faculty?: any,
  initialTab?: 'manage' | 'results' | 'ai',
}) {
  const [exams, setExams] = useState(initialExams)
  const [activeTab, setActiveTab] = useState<'manage' | 'results' | 'ai'>(initialTab)

  const switchTab = (tab: 'manage' | 'results' | 'ai') => {
    setActiveTab(tab)
    updateUrlQuery({ tab: tab === 'manage' ? null : tab })
  }
  const [showCreate, setShowCreate] = useState(false)
  const [loading, setLoading] = useState(false)
  
  // Results Filter state
  const [resultSearch, setResultSearch] = useState('')
  const [resultDate, setResultDate] = useState('')
  const [resultExamId, setResultExamId] = useState('')
  const [resultSection, setResultSection] = useState('')
  const [resultBatch, setResultBatch] = useState('')

  // EXACT AI Generation Modal State
  const [isGenerating, setIsGenerating] = useState(false)
  const [scheduleMode, setScheduleMode] = useState<'today' | 'custom'>('today')
  const [scheduleDate, setScheduleDate] = useState('')
  const [scheduleHour, setScheduleHour] = useState('10')
  const [scheduleMinute, setScheduleMinute] = useState('00')
  const [scheduleAmPm, setScheduleAmPm] = useState<'AM'|'PM'>('AM')
  
  const [numQuestions, setNumQuestions] = useState('10')
  const [durationMinutes, setDurationMinutes] = useState('60')

  const router = useRouter()

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    await createAssessment(formData)
    setShowCreate(false)
    router.refresh()
    setLoading(false)
  }

  const handleAIGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const topic = formData.get('topic') as string
    const file = formData.get('file') as File
    
    if (formData.get('numQuestions') === 'custom') {
      formData.set('numQuestions', formData.get('customNumQuestions') as string)
    }

    if (!topic.trim() && (!file || file.size === 0)) {
      alert('Please provide a topic or upload notes to generate the test.')
      return
    }

    setIsGenerating(true)
    
    try {
      const res = await fetch('/api/generate-test', {
        method: 'POST',
        body: formData
      })
      
      const data = await res.json()
      if (data.error) throw new Error(data.error)
      
      let scheduledForDate: Date | undefined
      if (scheduleMode === 'today') {
        const d = new Date()
        let hr = parseInt(scheduleHour)
        if (scheduleAmPm === 'PM' && hr < 12) hr += 12
        if (scheduleAmPm === 'AM' && hr === 12) hr = 0
        d.setHours(hr, parseInt(scheduleMinute), 0, 0)
        scheduledForDate = d
      } else if (scheduleDate) {
        const d = new Date(scheduleDate)
        let hr = parseInt(scheduleHour)
        if (scheduleAmPm === 'PM' && hr < 12) hr += 12
        if (scheduleAmPm === 'AM' && hr === 12) hr = 0
        d.setHours(hr, parseInt(scheduleMinute), 0, 0)
        scheduledForDate = d
      }

      const examDuration = Number(formData.get('duration')) || 60
      const examTotalMarks = Number(formData.get('totalMarks')) || 100
      const examType = formData.get('examType') as string || 'General'
      
      const numQ = data.questions.length || 1
      const marksPerQuestion = parseFloat((examTotalMarks / numQ).toFixed(1))

      const formattedQuestions = data.questions.map((q: any) => ({
        questionText: q.question, // Adapt to Faculty assessment schema
        options: q.options,
        correctOptionIndex: q.correctAnswer,
        marks: marksPerQuestion
      }))

      const finalTopic = file && file.size > 0 ? file.name : topic
      
      const sections = (formData.getAll('sections') as string[]).filter(Boolean)
      const batches = (formData.getAll('batches') as string[]).filter(Boolean)
      const specificStudents = (formData.getAll('specificStudents') as string[]).filter(Boolean)
      
      // We pass the new questions and scheduledFor
      await createAIAssessment(`${finalTopic}`, 'AI Generated', examType, examDuration, examTotalMarks, formattedQuestions, scheduledForDate, sections, batches, specificStudents)
      
      alert('AI Exam successfully created!')
      setActiveTab('manage')
      router.refresh()
    } catch (err: any) {
      alert(err.message || 'Failed to generate AI exam')
    }
    setIsGenerating(false)
  }

  const handleToggle = async (id: string, status: string) => {
    setExams(exams.map(e => e._id === id ? { ...e, status: status === 'Published' ? 'Draft' : 'Published' } : e))
    await toggleAssessmentStatus(id, status)
    router.refresh()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this exam?')) return
    setExams(exams.filter(e => e._id !== id))
    await deleteAssessment(id)
    router.refresh()
  }

  const exportResultsToExcel = () => {
    const dataToExport = filteredSubmissions.map(s => ({
      'Student Name': s.studentId.name,
      'Email': s.studentId.email,
      'Section': s.studentId.section,
      'Exam Title': s.assessmentId.title,
      'Category': s.assessmentId.category,
      'Score': s.score || 0,
      'Total Marks': s.totalMarks,
      'Percentage': s.score ? Math.round((s.score / s.totalMarks) * 100) + '%' : '0%',
      'Status': s.status,
      'Date': new Date(s.submittedAt || s.updatedAt).toLocaleDateString()
    }))

    const ws = XLSX.utils.json_to_sheet(dataToExport)
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Results')
    XLSX.writeFile(wb, `ExamTrack_Results_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  const filteredSubmissions = submissions.filter(s => {
    const searchMatch = s.studentId.name.toLowerCase().includes(resultSearch.toLowerCase()) || 
                        s.assessmentId.title.toLowerCase().includes(resultSearch.toLowerCase())
    const examMatch = resultExamId ? s.assessmentId._id === resultExamId : true
    const dateMatch = resultDate ? (s.submittedAt || s.updatedAt).startsWith(resultDate) : true
    const sectionMatch = resultSection ? s.studentId.section === resultSection : true
    const batchMatch = resultBatch ? s.studentId.batch === resultBatch : true
    
    return searchMatch && examMatch && dateMatch && sectionMatch && batchMatch
  })

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-[28px] font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <FileText className="w-8 h-8 text-indigo-600" /> My Exams & Assessments
          </h2>
          <p className="text-[15px] text-slate-500 mt-1">Manage tests, generate via AI, and analyze results.</p>
        </div>
      </div>

      <div className="flex flex-wrap bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-fit gap-1">
        <button 
          onClick={() => switchTab('manage')} 
          className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === 'manage' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >
          Manage Exams
        </button>
        <button 
          onClick={() => switchTab('ai')} 
          className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${activeTab === 'ai' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >
          <Sparkles className="w-4 h-4" /> AI Generator
        </button>
        <button 
          onClick={() => switchTab('results')} 
          className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors ${activeTab === 'results' ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm' : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'}`}
        >
          Results & Analytics
        </button>
      </div>

      {activeTab === 'manage' && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button onClick={() => setShowCreate(!showCreate)} className="bg-indigo-600 hover:bg-indigo-700 text-white">
              <Plus className="w-4 h-4 mr-2" /> Create Exam Manually
            </Button>
          </div>

          {showCreate && (
            <Card className="bg-white dark:bg-slate-900 border-indigo-100 dark:border-indigo-900/50">
              <CardHeader>
                <CardTitle className="text-lg">Create New Exam</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Exam Title</label>
                      <Input name="title" required placeholder="e.g. Midterm Physics" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Category/Subject</label>
                      <Input name="category" placeholder="e.g. Physics" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Exam Type</label>
                      <Input name="examType" placeholder="e.g. Mid Term, Final" defaultValue="General" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Duration (Minutes)</label>
                      <Input name="duration" type="number" defaultValue="60" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Total Marks</label>
                      <Input name="totalMarks" type="number" defaultValue="100" required />
                    </div>
                  </div>
                  
                  <div className="border-t border-slate-200 dark:border-slate-800 pt-4 mt-4">
                    <h4 className="text-sm font-semibold mb-3">Target Audience (Leave empty to assign to everyone)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-xs text-slate-500 font-medium">Filter by Section</label>
                        <div className="flex flex-col gap-2 max-h-32 overflow-y-auto p-2 border border-slate-200 rounded-md">
                          {faculty?.sectionsTaught?.map((sec: string) => (
                            <label key={sec} className="flex items-center gap-2 text-sm">
                              <input type="checkbox" name="sections" value={sec} className="rounded border-slate-300" />
                              {sec}
                            </label>
                          ))}
                          {!faculty?.sectionsTaught?.length && <span className="text-xs text-slate-400">No sections assigned</span>}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs text-slate-500 font-medium">Filter by Batch</label>
                        <div className="flex flex-col gap-2 max-h-32 overflow-y-auto p-2 border border-slate-200 rounded-md">
                          {faculty?.batchesTaught?.map((bat: string) => (
                            <label key={bat} className="flex items-center gap-2 text-sm">
                              <input type="checkbox" name="batches" value={bat} className="rounded border-slate-300" />
                              {bat}
                            </label>
                          ))}
                          {!faculty?.batchesTaught?.length && <span className="text-xs text-slate-400">No batches assigned</span>}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs text-slate-500 font-medium">Specific Students</label>
                        <div className="flex flex-col gap-2 max-h-32 overflow-y-auto p-2 border border-slate-200 rounded-md">
                          {myStudents.map((stu: any) => (
                            <label key={stu._id} className="flex items-center gap-2 text-sm">
                              <input type="checkbox" name="specificStudents" value={stu._id} className="rounded border-slate-300" />
                              <span className="truncate" title={`${stu.name} (${stu.studentId})`}>{stu.name}</span>
                            </label>
                          ))}
                          {!myStudents.length && <span className="text-xs text-slate-400">No students found</span>}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>Cancel</Button>
                    <Button type="submit" disabled={loading} className="bg-indigo-600 text-white hover:bg-indigo-700">
                      {loading ? 'Creating...' : 'Save Exam Shell'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {exams.length === 0 ? (
            <div className="p-12 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              No exams found. Click "Create Exam" to get started.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {exams.map((exam) => (
                <div key={exam._id} className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition-shadow relative group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl">
                      <FileText className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                      exam.status === 'Published' 
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400' 
                        : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                    }`}>
                      {exam.status}
                    </span>
                  </div>
                  
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-2">
                    {exam.title}
                  </h3>
                  
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                    Category: {exam.category || 'N/A'}
                  </p>
                  
                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className="text-xs font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md">
                      {exam.questions?.length || 0} Questions
                    </span>
                    <span className="text-xs font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md">
                      {exam.durationMinutes} mins
                    </span>
                    {exam.scheduledFor && (
                      <span className="text-xs font-medium px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded-md flex items-center gap-1">
                        <Calendar className="w-3 h-3"/> {new Date(exam.scheduledFor).toLocaleDateString()}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex flex-wrap gap-2">
                      <Button variant="outline" size="sm" onClick={() => router.push(`/faculty/exams/${exam._id}`)} className="px-3">
                        <Edit className="w-4 h-4 mr-1" /> Edit
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => router.push(`/faculty/exams/${exam._id}/preview`)} className="px-3 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50">
                        <Play className="w-4 h-4 mr-1" /> Preview
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleToggle(exam._id, exam.status)}
                        className={`px-3 ${exam.status === 'Published' ? 'text-amber-600 hover:text-amber-700' : 'text-emerald-600 hover:text-emerald-700'}`}
                      >
                        {exam.status === 'Published' ? <PowerOff className="w-4 h-4 mr-1" /> : <Power className="w-4 h-4 mr-1" />}
                        {exam.status === 'Published' ? 'Unpublish' : 'Publish'}
                      </Button>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => handleDelete(exam._id)} className="text-red-500 hover:text-red-600 hover:bg-red-50 px-3">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'ai' && (
        <Card className="bg-white dark:bg-slate-900 border-indigo-100 dark:border-indigo-900/50 shadow-sm max-w-2xl mx-auto">
          <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800/50">
            <CardTitle className="text-2xl flex items-center gap-2 text-indigo-900 dark:text-indigo-300">
              <BrainCircuit className="w-7 h-7 text-indigo-600" /> Generate AI Exam
            </CardTitle>
            <p className="text-slate-500 text-sm">Create a complete exam from syllabus topics or PDF notes</p>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleAIGenerate}>
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">Topic / Syllabus to cover</label>
                <input 
                  type="text" 
                  name="topic" 
                  placeholder="e.g. Newton's Laws of Motion" 
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                />
              </div>
              
              <div className="mb-4">
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">OR Upload PDF Notes</label>
                <input 
                  type="file" 
                  name="file" 
                  accept="application/pdf"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2" 
                />
              </div>

              <div className="mb-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Exam Type</label>
                    <input 
                      type="text" 
                      name="examType" 
                      defaultValue="General"
                      placeholder="e.g. Mid Term"
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Number of Questions</label>
                    <select 
                      name="numQuestions" 
                      value={numQuestions}
                      onChange={(e) => setNumQuestions(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                    >
                      <option value="5">5 Questions (Quick Quiz)</option>
                      <option value="10">10 Questions (Standard)</option>
                      <option value="20">20 Questions (Full Test)</option>
                      <option value="custom">Custom...</option>
                    </select>
                    {numQuestions === 'custom' && (
                      <input 
                        type="number" 
                        name="customNumQuestions" 
                        placeholder="Enter number (1-100)" 
                        min="1" max="100" required
                        className="w-full mt-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                      />
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Duration (Minutes)</label>
                    <input 
                      type="number" 
                      name="duration" 
                      value={durationMinutes}
                      onChange={(e) => setDurationMinutes(e.target.value)}
                      min="1" max="60" required
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">Total Marks</label>
                    <input 
                      type="number" 
                      name="totalMarks" 
                      defaultValue="100"
                      min="1" max="1000" required
                      className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none" 
                    />
                  </div>
                </div>
              </div>

              <div className="mb-6 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50">
                <label className="block text-sm font-bold mb-3 text-slate-700 dark:text-slate-300">Schedule Test</label>
                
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
                      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg pl-10 pr-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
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
                    {Array.from({ length: 60 }).map((_, i) => {
                      const m = i.toString().padStart(2, '0')
                      return <option key={m} value={m}>{m}</option>
                    })}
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

              <div className="mb-6 border-t border-slate-200 dark:border-slate-800 pt-4">
                <h4 className="text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300">Target Audience (Leave empty to assign to everyone)</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs text-slate-500 font-medium">Filter by Section</label>
                    <div className="flex flex-col gap-2 max-h-32 overflow-y-auto p-2 border border-slate-200 rounded-md bg-white dark:bg-slate-900">
                      {faculty?.sectionsTaught?.map((sec: string) => (
                        <label key={sec} className="flex items-center gap-2 text-sm">
                          <input type="checkbox" name="sections" value={sec} className="rounded border-slate-300" />
                          {sec}
                        </label>
                      ))}
                      {!faculty?.sectionsTaught?.length && <span className="text-xs text-slate-400">No sections assigned</span>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-500 font-medium">Filter by Batch</label>
                    <div className="flex flex-col gap-2 max-h-32 overflow-y-auto p-2 border border-slate-200 rounded-md bg-white dark:bg-slate-900">
                      {faculty?.batchesTaught?.map((bat: string) => (
                        <label key={bat} className="flex items-center gap-2 text-sm">
                          <input type="checkbox" name="batches" value={bat} className="rounded border-slate-300" />
                          {bat}
                        </label>
                      ))}
                      {!faculty?.batchesTaught?.length && <span className="text-xs text-slate-400">No batches assigned</span>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs text-slate-500 font-medium">Specific Students</label>
                    <div className="flex flex-col gap-2 max-h-32 overflow-y-auto p-2 border border-slate-200 rounded-md bg-white dark:bg-slate-900">
                      {myStudents.map((stu: any) => (
                        <label key={stu._id} className="flex items-center gap-2 text-sm">
                          <input type="checkbox" name="specificStudents" value={stu._id} className="rounded border-slate-300" />
                          <span className="truncate" title={`${stu.name} (${stu.studentId})`}>{stu.name}</span>
                        </label>
                      ))}
                      {!myStudents.length && <span className="text-xs text-slate-400">No students found</span>}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end">
                <Button type="submit" disabled={isGenerating} className="w-full py-6 text-lg bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg">
                  {isGenerating ? <><Loader2 className="w-5 h-5 mr-2 animate-spin" /> Generating Exam...</> : 'Generate Exam'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'results' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row flex-wrap gap-4 items-end">
            <div className="space-y-2 flex-[2] min-w-[200px]">
              <label className="text-xs font-semibold text-slate-500 uppercase">Search Name/Test</label>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input 
                  type="text" 
                  value={resultSearch}
                  onChange={(e) => setResultSearch(e.target.value)}
                  placeholder="Student or Exam Title..."
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:border-indigo-500" 
                />
              </div>
            </div>
            <div className="space-y-2 flex-1 min-w-[150px]">
              <label className="text-xs font-semibold text-slate-500 uppercase">Filter by Exam</label>
              <select 
                value={resultExamId}
                onChange={(e) => setResultExamId(e.target.value)}
                className="w-full py-2 px-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:border-indigo-500"
              >
                <option value="">All Exams</option>
                {exams.map(e => (
                  <option key={e._id} value={e._id}>{e.title}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2 flex-1 min-w-[150px]">
              <label className="text-xs font-semibold text-slate-500 uppercase">Filter by Section</label>
              <select 
                value={resultSection}
                onChange={(e) => setResultSection(e.target.value)}
                className="w-full py-2 px-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:border-indigo-500"
              >
                <option value="">All Sections</option>
                {faculty?.sectionsTaught?.map((sec: string) => (
                  <option key={sec} value={sec}>{sec}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2 flex-1 min-w-[150px]">
              <label className="text-xs font-semibold text-slate-500 uppercase">Filter by Batch</label>
              <select 
                value={resultBatch}
                onChange={(e) => setResultBatch(e.target.value)}
                className="w-full py-2 px-3 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:border-indigo-500"
              >
                <option value="">All Batches</option>
                {faculty?.batchesTaught?.map((bat: string) => (
                  <option key={bat} value={bat}>{bat}</option>
                ))}
              </select>
            </div>
            <div className="space-y-2 flex-1 min-w-[150px]">
              <label className="text-xs font-semibold text-slate-500 uppercase">Filter by Date</label>
              <div className="relative">
                <Calendar className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
                <input 
                  type="date" 
                  value={resultDate}
                  onChange={(e) => setResultDate(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:border-indigo-500" 
                />
              </div>
            </div>
            <div className="flex-1 min-w-[150px]">
              <Button onClick={exportResultsToExcel} className="w-full bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center gap-2">
                <FileSpreadsheet className="w-4 h-4" /> Export
              </Button>
            </div>
          </div>

          <Card className="bg-white dark:bg-slate-900 shadow-sm border-slate-200 dark:border-slate-800">
            <CardContent className="p-0 overflow-x-auto">
              {filteredSubmissions.length === 0 ? (
                <div className="p-12 text-center text-slate-500 flex flex-col items-center">
                  <Filter className="w-8 h-8 text-slate-300 mb-2" />
                  No results found matching your filters.
                </div>
              ) : (
                <table className="w-full text-sm text-left">
                  <thead className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 font-medium">
                    <tr>
                      <th className="px-6 py-4">Student</th>
                      <th className="px-6 py-4">Section</th>
                      <th className="px-6 py-4">Exam Title</th>
                      <th className="px-6 py-4">Date</th>
                      <th className="px-6 py-4 text-center">Score</th>
                      <th className="px-6 py-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800/50">
                    {filteredSubmissions.map((s) => {
                      const percentage = s.score ? Math.round((s.score / s.totalMarks) * 100) : 0
                      return (
                        <tr key={s._id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-800 dark:text-slate-200">{s.studentId.name}</div>
                            <div className="text-xs text-slate-500">{s.studentId.email}</div>
                          </td>
                          <td className="px-6 py-4 text-slate-600 dark:text-slate-300">{s.studentId.section}</td>
                          <td className="px-6 py-4 font-medium text-slate-700 dark:text-slate-300">{s.assessmentId.title}</td>
                          <td className="px-6 py-4 text-slate-500">{new Date(s.submittedAt || s.updatedAt).toLocaleDateString()}</td>
                          <td className="px-6 py-4 text-center">
                            <span className={`font-bold ${percentage >= 75 ? 'text-emerald-600' : percentage >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                              {s.score || 0} / {s.totalMarks} ({percentage}%)
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 rounded-full text-xs font-semibold">
                              <CheckCircle className="w-3 h-3" /> {s.status}
                            </span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
