'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import {
  Search,
  FileText,
  Users,
  Clock,
  CheckCircle2,
  FileEdit,
  FileUp,
  Play,
  Loader2,
  X,
} from 'lucide-react'
import { ExamPlatformPlayer, ExamPlatformQuestion } from '@/components/exam/ExamPlatformPlayer'
import { updateUrlQuery } from '@/lib/url-state'

export interface AdminExamItem {
  _id: string
  title: string
  category: string
  examType: string
  status: string
  durationMinutes: number
  totalMarks: number
  questionCount: number
  questions: ExamPlatformQuestion[]
  submissionCount: number
  facultyName: string
  facultyEmail: string
  sections: string[]
  batches: string[]
  scheduledFor: string | null
  createdAt: string
}

const ADMIN_PDF_PREVIEW_KEY = 'admin_exam_platform_preview'

export default function AdminExamsClient({
  exams,
  initialPlayId = null,
  initialStatus = 'ALL',
}: {
  exams: AdminExamItem[]
  initialPlayId?: string | null
  initialStatus?: 'ALL' | 'Published' | 'Draft'
}) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Published' | 'Draft'>(initialStatus)

  // PDF MCQ Upload -> Exam Platform state
  const [showPdfUpload, setShowPdfUpload] = useState(false)
  const [isUploadingPdf, setIsUploadingPdf] = useState(false)
  const [numQuestions, setNumQuestions] = useState('10')
  const [durationMinutes, setDurationMinutes] = useState('30')
  const [activePlatformData, setActivePlatformData] = useState<{
    id?: string
    title: string
    subtitle?: string
    durationMinutes: number
    questions: ExamPlatformQuestion[]
  } | null>(() => {
    if (!initialPlayId || initialPlayId === 'pdf') return null
    const matched = exams.find((e) => e._id === initialPlayId)
    if (!matched || !matched.questions?.length) return null
    return {
      id: matched._id,
      title: matched.title,
      subtitle: matched.examType || 'Exam Preview',
      durationMinutes: matched.durationMinutes || 60,
      questions: matched.questions,
    }
  })

  // Restore ad-hoc PDF/file MCQ preview if admin refreshes while inside ExamPlatformPlayer
  useEffect(() => {
    if (initialPlayId !== 'pdf' || activePlatformData) return
    try {
      const saved = sessionStorage.getItem(ADMIN_PDF_PREVIEW_KEY)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (parsed && Array.isArray(parsed.questions) && parsed.questions.length > 0) {
          setActivePlatformData(parsed)
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [initialPlayId, activePlatformData])

  const changeStatusFilter = (status: 'ALL' | 'Published' | 'Draft') => {
    setStatusFilter(status)
    updateUrlQuery({ status: status === 'ALL' ? null : status })
  }

  const openExamPreview = (exam: AdminExamItem) => {
    setActivePlatformData({
      id: exam._id,
      title: exam.title,
      subtitle: exam.examType || 'Exam Preview',
      durationMinutes: exam.durationMinutes || 60,
      questions: exam.questions,
    })
    updateUrlQuery({ play: exam._id })
  }

  const closePlatformPreview = () => {
    setActivePlatformData(null)
    updateUrlQuery({ play: null })
    try {
      sessionStorage.removeItem(ADMIN_PDF_PREVIEW_KEY)
    } catch {
      // Ignore
    }
  }

  const filtered = exams.filter((exam) => {
    const matchesStatus = statusFilter === 'ALL' || exam.status === statusFilter
    const q = search.trim().toLowerCase()
    if (!q) return matchesStatus

    const haystack = [
      exam.title,
      exam.category,
      exam.examType,
      exam.facultyName,
      exam.facultyEmail,
      ...exam.sections,
      ...exam.batches,
    ]
      .join(' ')
      .toLowerCase()

    return matchesStatus && haystack.includes(q)
  })

  const publishedCount = exams.filter((e) => e.status === 'Published').length
  const draftCount = exams.filter((e) => e.status === 'Draft').length
  const totalSubmissions = exams.reduce((acc, e) => acc + e.submissionCount, 0)

  const handlePdfMcqUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const formData = new FormData(e.currentTarget)
    const file = formData.get('file') as File | null
    const topic = (formData.get('topic') as string) || ''

    if (formData.get('numQuestions') === 'custom') {
      formData.set('numQuestions', formData.get('customNumQuestions') as string)
    }

    if ((!file || file.size === 0) && !topic.trim()) {
      alert('Please upload a PDF MCQ file or enter a topic.')
      return
    }

    formData.set('mode', 'pdf-mcq')
    setIsUploadingPdf(true)

    try {
      const res = await fetch('/api/generate-test', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to parse PDF MCQs')
      }

      const title =
        topic.trim() ||
        (file && file.name ? file.name.replace(/\.pdf$/i, '') : 'PDF MCQ Exam')

      const payload = {
        id: 'pdf',
        title,
        subtitle: 'PDF MCQ Exam Platform',
        durationMinutes: Number(durationMinutes) || 30,
        questions: data.questions || [],
      }
      try {
        sessionStorage.setItem(ADMIN_PDF_PREVIEW_KEY, JSON.stringify(payload))
      } catch {
        // Ignore storage errors
      }
      setActivePlatformData(payload)
      updateUrlQuery({ play: 'pdf' })
      setShowPdfUpload(false)
    } catch (err: any) {
      alert(err.message || 'Failed to load PDF MCQs')
    } finally {
      setIsUploadingPdf(false)
    }
  }

  if (activePlatformData) {
    return (
      <ExamPlatformPlayer
        title={activePlatformData.title}
        examLabel={activePlatformData.subtitle}
        topic={activePlatformData.title}
        subtitle={activePlatformData.subtitle}
        userName="Admin"
        durationMinutes={activePlatformData.durationMinutes}
        questions={activePlatformData.questions}
        onExit={closePlatformPreview}
        exitLabel="Back to All Exams"
        storageKey={`exam_platform_admin_${activePlatformData.id || 'pdf'}`}
      />
    )
  }

  return (
    <div className="space-y-6 pb-12 max-w-[1400px] mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
            All Exams & Assessments
          </h2>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Platform-wide overview of all assessments created by faculty, plus PDF MCQ Exam Platform preview.
          </p>
        </div>

        <Button
          onClick={() => setShowPdfUpload((prev) => !prev)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white gap-2 shrink-0"
        >
          <FileUp className="w-4 h-4" /> Upload PDF MCQ
        </Button>
      </div>

      {showPdfUpload && (
        <Card className="bg-white dark:bg-slate-900 border-indigo-200 dark:border-indigo-900/60 shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
            <div>
              <CardTitle className="text-lg text-slate-900 dark:text-white">
                Upload PDF MCQ into Exam Platform
              </CardTitle>
              <CardDescription>
                Upload a PDF containing MCQs (or lecture notes) to open it directly inside the Exam Platform UI.
              </CardDescription>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setShowPdfUpload(false)}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handlePdfMcqUpload} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Exam Title / Topic (Optional)
                  </label>
                  <Input name="topic" placeholder="e.g. Physics Chapter 2 MCQ Sheet" />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Upload PDF MCQ File
                  </label>
                  <input
                    type="file"
                    name="file"
                    accept="application/pdf"
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-1.5 text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Number of Questions
                  </label>
                  <select
                    name="numQuestions"
                    value={numQuestions}
                    onChange={(e) => setNumQuestions(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-3 py-2 text-sm"
                  >
                    <option value="5">5 Questions</option>
                    <option value="10">10 Questions</option>
                    <option value="20">20 Questions</option>
                    <option value="custom">Custom...</option>
                  </select>
                  {numQuestions === 'custom' && (
                    <Input
                      type="number"
                      name="customNumQuestions"
                      min="1"
                      max="100"
                      placeholder="Enter count (1-100)"
                      required
                      className="mt-2"
                    />
                  )}
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Duration (Minutes)
                  </label>
                  <Input
                    type="number"
                    min="1"
                    max="180"
                    value={durationMinutes}
                    onChange={(e) => setDurationMinutes(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" variant="outline" onClick={() => setShowPdfUpload(false)}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isUploadingPdf}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  {isUploadingPdf ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" /> Loading Exam Platform...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-2" /> Open in Exam Platform
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Summary Stats */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center text-blue-600">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Total Exams</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{exams.length}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-emerald-50 dark:bg-emerald-900/20 flex items-center justify-center text-emerald-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Published</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{publishedCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-amber-50 dark:bg-amber-900/20 flex items-center justify-center text-amber-600">
              <FileEdit className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Drafts</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{draftCount}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
          <CardContent className="p-5 flex items-center gap-4">
            <div className="w-11 h-11 rounded-full bg-purple-50 dark:bg-purple-900/20 flex items-center justify-center text-purple-600">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Total Submissions</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalSubmissions}</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
        <CardHeader className="border-b border-slate-100 dark:border-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <CardTitle className="text-lg font-bold text-slate-900 dark:text-white">Exams Directory</CardTitle>
            <CardDescription>Search by exam title, faculty, exam type, section, or batch.</CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search exams..."
                className="pl-9"
              />
            </div>
            <div className="flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden text-sm">
              {(['ALL', 'Published', 'Draft'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => changeStatusFilter(status)}
                  className={`px-3 py-1.5 font-medium transition-colors ${
                    statusFilter === status
                      ? 'bg-blue-600 text-white'
                      : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {status === 'ALL' ? 'All' : status}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0 overflow-x-auto">
          {filtered.length === 0 ? (
            <div className="text-center py-14 text-slate-500 dark:text-slate-400">
              No exams match your current filter.
            </div>
          ) : (
            <table className="w-full text-sm text-left">
              <thead className="text-xs uppercase text-slate-500 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3.5 font-semibold">Exam Title</th>
                  <th className="px-6 py-3.5 font-semibold">Type / Category</th>
                  <th className="px-6 py-3.5 font-semibold">Faculty</th>
                  <th className="px-6 py-3.5 font-semibold">Sections / Batches</th>
                  <th className="px-6 py-3.5 font-semibold">Duration & Marks</th>
                  <th className="px-6 py-3.5 font-semibold">Submissions</th>
                  <th className="px-6 py-3.5 font-semibold">Status</th>
                  <th className="px-6 py-3.5 font-semibold text-right">Preview</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
                {filtered.map((exam) => (
                  <tr key={exam._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 dark:text-white">{exam.title}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {exam.questionCount} {exam.questionCount === 1 ? 'question' : 'questions'}
                        {exam.scheduledFor ? ` • Scheduled ${new Date(exam.scheduledFor).toLocaleDateString()}` : ''}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-slate-700 dark:text-slate-200">{exam.examType || 'General'}</span>
                      {exam.category && (
                        <div className="text-xs text-slate-500 dark:text-slate-400">{exam.category}</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800 dark:text-slate-200">{exam.facultyName}</div>
                      <div className="text-xs text-slate-500 dark:text-slate-400">{exam.facultyEmail}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {exam.sections.map((s) => (
                          <Badge key={`sec-${s}`} variant="secondary" className="text-xs">
                            Sec {s}
                          </Badge>
                        ))}
                        {exam.batches.map((b) => (
                          <Badge key={`bat-${b}`} variant="outline" className="text-xs">
                            {b}
                          </Badge>
                        ))}
                        {exam.sections.length === 0 && exam.batches.length === 0 && (
                          <span className="text-xs text-slate-400">All / Unassigned</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-slate-600 dark:text-slate-300">
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{exam.durationMinutes} min</span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        {exam.totalMarks} marks
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-200">
                      {exam.submissionCount}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={exam.status === 'Published' ? 'default' : 'secondary'}
                        className={
                          exam.status === 'Published'
                            ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-100 dark:bg-slate-800 dark:text-slate-300'
                        }
                      >
                        {exam.status}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={!exam.questions?.length}
                        onClick={() => openExamPreview(exam)}
                        className="text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                      >
                        <Play className="w-3.5 h-3.5 mr-1" /> Platform
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
