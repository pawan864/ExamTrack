'use client'

import { useEffect, useRef, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  MonitorPlay,
  Plus,
  Edit,
  Trash2,
  Power,
  PowerOff,
  Sparkles,
  Calendar,
  Loader2,
  Play,
  FileUp,
  FileText,
  X,
  Download,
  ChevronDown,
  Presentation,
  BookOpen,
} from 'lucide-react'
import {
  createLecturePractice,
  createAILecturePractice,
  toggleLecturePracticeStatus,
  deleteLecturePractice,
  createAILectureNote,
  toggleLectureNoteStatus,
  deleteLectureNote,
} from './actions'
import { useRouter } from 'next/navigation'
import { ExamPlatformPlayer } from '@/components/exam/ExamPlatformPlayer'
import LectureSlidesPlayer from '@/components/exam/LectureSlidesPlayer'
import { updateUrlQuery } from '@/lib/url-state'
import {
  downloadQuestionsAsDocx,
  downloadQuestionsAsPdf,
  downloadLectureSlidesAsPdf,
  downloadLectureSlidesAsDocx,
} from '@/lib/export-questions'

export default function OnlineLectureClient({
  initialPractices,
  initialLectureNotes = [],
  myStudents = [],
  faculty = null,
  initialTab = 'manage',
  initialPlayId = null,
  initialPlayLectureId = null,
}: {
  initialPractices: any[]
  initialLectureNotes?: any[]
  myStudents?: any[]
  faculty?: any
  initialTab?: 'manage' | 'ai' | 'lecture'
  initialPlayId?: string | null
  initialPlayLectureId?: string | null
}) {
  const [practices, setPractices] = useState(initialPractices)
  const [lectureNotes, setLectureNotes] = useState(initialLectureNotes)
  const [activeTab, setActiveTab] = useState<'manage' | 'ai' | 'lecture'>(initialTab)
  const [showCreate, setShowCreate] = useState(false)
  const [loading, setLoading] = useState(false)

  // AI Generator state (Online Lecture Creation: Exam Name, Year, Total Questions, Platform Name, Subject, Topic, Question Type, Tag, File Upload, Prompt)
  const [isGenerating, setIsGenerating] = useState(false)
  const [numQuestions, setNumQuestions] = useState('')
  const [questionType, setQuestionType] = useState('MCQ')
  const [tagOption, setTagOption] = useState('Practice MCQ')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isDraggingFile, setIsDraggingFile] = useState(false)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  // AI Lecture (Slide-Wise Notes) generator state
  const [isGeneratingLecture, setIsGeneratingLecture] = useState(false)
  const [lectureNumSlides, setLectureNumSlides] = useState('8')
  const [lectureFile, setLectureFile] = useState<File | null>(null)
  const [isDraggingLectureFile, setIsDraggingLectureFile] = useState(false)
  const lectureFileInputRef = useRef<HTMLInputElement | null>(null)

  // Exam platform & AI Lecture slides view state (restored from URL on refresh)
  const [activePlatformPractice, setActivePlatformPractice] = useState<any | null>(() =>
    initialPlayId ? initialPractices.find((p) => p._id === initialPlayId) || null : null
  )
  const [activeLectureNote, setActiveLectureNote] = useState<any | null>(() =>
    initialPlayLectureId ? initialLectureNotes.find((n) => n._id === initialPlayLectureId) || null : null
  )
  const [openDownloadId, setOpenDownloadId] = useState<string | null>(null)
  const [downloadingKey, setDownloadingKey] = useState<string | null>(null)

  useEffect(() => {
    if (!openDownloadId) return
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest('[data-download-menu-root]')) {
        setOpenDownloadId(null)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenDownloadId(null)
    }
    document.addEventListener('pointerdown', handleOutside, true)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', handleOutside, true)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [openDownloadId])

  const handleDownloadPractice = async (practice: any, format: 'pdf' | 'docx') => {
    if (!practice?.questions?.length) return
    setOpenDownloadId(null)
    setDownloadingKey(`${practice._id}:${format}`)
    try {
      if (format === 'pdf') {
        await downloadQuestionsAsPdf(practice)
      } else {
        downloadQuestionsAsDocx(practice)
      }
    } catch (err: any) {
      alert(err?.message || `Failed to download ${format.toUpperCase()}`)
    } finally {
      setDownloadingKey(null)
    }
  }

  const handleDownloadLecture = async (note: any, format: 'pdf' | 'docx') => {
    if (!note?.slides?.length) return
    setOpenDownloadId(null)
    setDownloadingKey(`lecture:${note._id}:${format}`)
    try {
      if (format === 'pdf') {
        await downloadLectureSlidesAsPdf(note)
      } else {
        downloadLectureSlidesAsDocx(note)
      }
    } catch (err: any) {
      alert(err?.message || `Failed to download ${format.toUpperCase()}`)
    } finally {
      setDownloadingKey(null)
    }
  }

  const switchTab = (tab: 'manage' | 'ai' | 'lecture') => {
    setActiveTab(tab)
    updateUrlQuery({ tab: tab === 'manage' ? null : tab })
  }

  const openPlatformPractice = (practice: any) => {
    setActiveLectureNote(null)
    setActivePlatformPractice(practice)
    updateUrlQuery({ tab: null, playLecture: null, play: practice._id })
  }

  const closePlatformPractice = () => {
    setActivePlatformPractice(null)
    updateUrlQuery({ play: null })
  }

  const openLectureSlides = (note: any) => {
    setActivePlatformPractice(null)
    setActiveLectureNote(note)
    updateUrlQuery({ tab: null, play: null, playLecture: note._id })
  }

  const closeLectureSlides = () => {
    setActiveLectureNote(null)
    updateUrlQuery({ playLecture: null })
  }

  const router = useRouter()

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    await createLecturePractice(formData)
    setShowCreate(false)
    router.refresh()
    setLoading(false)
  }

  const handleAIGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const examName = ((formData.get('examName') as string) || '').trim()
    const examYear = ((formData.get('examYear') as string) || '').trim()
    const subjectInput = ((formData.get('subject') as string) || '').trim()
    const topicInput = ((formData.get('topicInput') as string) || '').trim()
    const platformName = ((formData.get('platformName') as string) || '').trim()
    const customPrompt = ((formData.get('customPrompt') as string) || '').trim()
    const rawQuestionType = ((formData.get('questionType') as string) || 'MCQ').trim()
    const customQuestionType = ((formData.get('customQuestionType') as string) || '').trim()
    const resolvedQuestionType = rawQuestionType === 'Custom' ? customQuestionType : rawQuestionType
    const rawTag = ((formData.get('tagOption') as string) || 'Practice MCQ').trim()
    const customTag = ((formData.get('customTag') as string) || '').trim()
    const resolvedTag = rawTag === 'Custom' ? customTag : rawTag
    const formFile = formData.get('file') as File | null
    const file = selectedFile || (formFile && formFile.size > 0 ? formFile : null)
    if (selectedFile) {
      formData.set('file', selectedFile)
    }

    if (formData.get('numQuestions') === 'custom') {
      formData.set('numQuestions', ((formData.get('customNumQuestions') as string) || '').trim())
    }

    const totalQuestionsValue = Number(formData.get('numQuestions'))
    if (
      !examName ||
      !examYear ||
      !platformName ||
      !subjectInput ||
      !topicInput ||
      !totalQuestionsValue ||
      totalQuestionsValue < 1 ||
      !resolvedQuestionType ||
      !resolvedTag
    ) {
      alert('Please fill all mandatory fields: Exam Name, Year, Total Questions, Platform Name, Subject, Topic, Question Type, and Tag.')
      return
    }

    const hasFile = !!(file && file.size > 0)

    const combinedExamLabel = [examName, examYear].filter(Boolean).join(' ') || 'Lecture Practice MCQ'
    const generationTopic = [combinedExamLabel, subjectInput, topicInput].filter(Boolean).join(' - ')
    formData.set('topic', generationTopic)
    formData.set('questionType', resolvedQuestionType)
    formData.set('tag', resolvedTag)
    formData.set('mode', 'pdf-mcq')
    setIsGenerating(true)

    try {
      const res = await fetch('/api/generate-test', {
        method: 'POST',
        body: formData,
      })

      const data = await res.json()
      if (!res.ok || data.error) throw new Error(data.error || 'Failed to generate questions')

      const numQ = data.questions.length || 1
      const totalMarks = numQ
      const marksPerQuestion = 1

      const formattedQuestions = data.questions.map((q: any) => {
        const isSubj = q.type === 'subjective' || !Array.isArray(q.options) || q.options.length === 0
        return {
          questionType: isSubj ? 'subjective' : 'mcq',
          questionText: q.question,
          options: isSubj ? [] : q.options,
          correctOptionIndex: isSubj ? -1 : (typeof q.correctAnswer === 'number' ? q.correctAnswer : 0),
          modelAnswer: q.modelAnswer || '',
          marks: marksPerQuestion,
        }
      })

      const uploadedBaseName = hasFile && file ? file.name.replace(/\.[^/.]+$/, '') : ''
      const finalTitle = topicInput || uploadedBaseName || combinedExamLabel

      const result = await createAILecturePractice(
        finalTitle,
        topicInput || uploadedBaseName || combinedExamLabel,
        resolvedTag || 'Lecture Practice MCQ',
        hasFile ? 'pdf' : 'ai',
        numQ,
        totalMarks,
        formattedQuestions,
        undefined,
        [],
        [],
        [],
        combinedExamLabel,
        subjectInput,
        platformName,
        examYear,
        resolvedQuestionType,
        resolvedTag
      )

      if (result.item) {
        setPractices((prev) => [result.item, ...prev])
        // Open directly in the Exam Platform view and sync URL so refresh keeps the test open
        openPlatformPractice(result.item)
      }

      setSelectedFile(null)
      if (fileInputRef.current) fileInputRef.current.value = ''
      setActiveTab('manage')
      router.refresh()
    } catch (err: any) {
      alert(err.message || 'Failed to generate Lecture Practice MCQ')
    } finally {
      setIsGenerating(false)
    }
  }

  const handleToggle = async (id: string, status: string) => {
    setPractices(
      practices.map((p) =>
        p._id === id ? { ...p, status: status === 'Published' ? 'Draft' : 'Published' } : p
      )
    )
    await toggleLecturePracticeStatus(id, status)
    router.refresh()
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this Lecture Practice MCQ?')) return
    setPractices(practices.filter((p) => p._id !== id))
    await deleteLecturePractice(id)
    router.refresh()
  }

  const handleLectureGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const formData = new FormData(form)
    const titleInput = ((formData.get('title') as string) || '').trim()
    const platformName = ((formData.get('platformName') as string) || 'GenZ Career Wing').trim()
    const subjectInput = ((formData.get('subject') as string) || '').trim()
    const topicInput = ((formData.get('topic') as string) || '').trim()
    const customPrompt = ((formData.get('customPrompt') as string) || '').trim()

    let slideCountValue = lectureNumSlides
    if (slideCountValue === 'custom') {
      slideCountValue = ((formData.get('customNumSlides') as string) || '8').trim()
    }
    formData.set('numSlides', slideCountValue || '8')

    const formFile = formData.get('file') as File | null
    const file = lectureFile || (formFile && formFile.size > 0 ? formFile : null)
    if (lectureFile) {
      formData.set('file', lectureFile)
    }

    const hasFile = Boolean(file && file.size > 0)
    if (!hasFile && !customPrompt && !topicInput && !titleInput) {
      alert('Please upload a lecture file (PDF, PPT, DOCX, JPG/PNG, CLS) or enter a Topic / Prompt.')
      return
    }

    setIsGeneratingLecture(true)
    try {
      const res = await fetch('/api/generate-lecture-notes', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()
      if (!res.ok || data.error) {
        throw new Error(data.error || 'Failed to generate slide-wise lecture notes')
      }

      const uploadedBaseName = hasFile && file ? file.name.replace(/\.[^/.]+$/, '') : ''
      const finalTitle = titleInput || topicInput || uploadedBaseName || 'AI Lecture Deck'

      const result = await createAILectureNote({
        title: finalTitle,
        platformName,
        subject: subjectInput,
        topic: topicInput || finalTitle,
        sourceFileName: hasFile && file ? file.name : '',
        sourceType: hasFile ? 'file' : 'ai',
        slides: data.slides || [],
      })

      if (result.note) {
        setLectureNotes((prev) => [result.note, ...prev])
        openLectureSlides(result.note)
      }

      setLectureFile(null)
      if (lectureFileInputRef.current) lectureFileInputRef.current.value = ''
      setActiveTab('manage')
      router.refresh()
    } catch (err: any) {
      alert(err?.message || 'Failed to generate AI Lecture Notes')
    } finally {
      setIsGeneratingLecture(false)
    }
  }

  const handleToggleLectureStatus = async (id: string, status: string) => {
    setLectureNotes((prev) =>
      prev.map((n) =>
        n._id === id ? { ...n, status: status === 'Published' ? 'Draft' : 'Published' } : n
      )
    )
    await toggleLectureNoteStatus(id, status)
    router.refresh()
  }

  const handleDeleteLecture = async (id: string) => {
    if (!confirm('Are you sure you want to delete this AI Lecture slide deck?')) return
    setLectureNotes((prev) => prev.filter((n) => n._id !== id))
    await deleteLectureNote(id)
    router.refresh()
  }

  if (activeLectureNote) {
    return (
      <LectureSlidesPlayer
        title={activeLectureNote.title}
        platformName={activeLectureNote.platformName || 'GenZ Career Wing'}
        subject={activeLectureNote.subject || ''}
        topic={activeLectureNote.topic || activeLectureNote.title}
        sourceFileName={activeLectureNote.sourceFileName || ''}
        slides={activeLectureNote.slides || []}
        teacherName={faculty?.name || 'Faculty'}
        teacherEmail={faculty?.email || ''}
        storageKey={`lecture_slides_${activeLectureNote._id}`}
        onClose={closeLectureSlides}
      />
    )
  }

  if (activePlatformPractice) {
    const mappedQuestions = (activePlatformPractice.questions || []).map((q: any) => {
      const isSubj = q.questionType === 'subjective' || !Array.isArray(q.options) || q.options.length === 0
      return {
        type: (isSubj ? 'subjective' : 'mcq') as 'mcq' | 'subjective',
        question: q.questionText,
        options: q.options || [],
        correctAnswer: q.correctOptionIndex ?? 0,
        modelAnswer: q.modelAnswer || '',
        marks: q.marks ?? 1,
      }
    })

    return (
      <ExamPlatformPlayer
        title={activePlatformPractice.title}
        brandTitle={activePlatformPractice.platformName || 'GenZ Career Wing'}
        examLabel={activePlatformPractice.examLabel || activePlatformPractice.category || 'Lecture Practice MCQ'}
        subject={activePlatformPractice.subject || ''}
        topic={activePlatformPractice.topic || activePlatformPractice.title}
        tag={activePlatformPractice.tag || ''}
        questionType={activePlatformPractice.questionType || ''}
        subtitle="Lecture Practice MCQ"
        userName={faculty?.name || 'Faculty'}
        durationMinutes={activePlatformPractice.durationMinutes || 30}
        questions={mappedQuestions}
        onExit={closePlatformPractice}
        exitLabel="Back to Online Lecture Creation"
        storageKey={`exam_platform_lecture_${activePlatformPractice._id}`}
      />
    )
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h2 className="text-[28px] font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <MonitorPlay className="w-8 h-8 text-emerald-600" /> Online Lecture Creation
          </h2>
          <p className="text-[15px] text-slate-500 mt-1">
            Create Lecture Practice MCQ content or convert PDF, PPT, DOCX, JPG/PNG, and CLS files into slide-wise AI Lecture notes.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-fit gap-1">
        <button
          type="button"
          onClick={() => switchTab('manage')}
          className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors ${
            activeTab === 'manage'
              ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          Lecture Library
        </button>
        <button
          type="button"
          onClick={() => switchTab('ai')}
          className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
            activeTab === 'ai'
              ? 'bg-white dark:bg-slate-900 text-indigo-600 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4" /> AI Generator &amp; PDF MCQ
        </button>
        <button
          type="button"
          onClick={() => switchTab('lecture')}
          className={`px-6 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
            activeTab === 'lecture'
              ? 'bg-white dark:bg-slate-900 text-violet-600 shadow-sm'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Presentation className="w-4 h-4" /> AI Lecture
        </button>
      </div>

      {activeTab === 'manage' && (
        <div className="space-y-6">
          <div className="flex flex-wrap justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => switchTab('lecture')}
              className="border-violet-200 text-violet-600 hover:bg-violet-50"
            >
              <Presentation className="w-4 h-4 mr-2" /> Create AI Lecture Slides
            </Button>
            <Button
              variant="outline"
              onClick={() => switchTab('ai')}
              className="border-indigo-200 text-indigo-600 hover:bg-indigo-50"
            >
              <FileUp className="w-4 h-4 mr-2" /> Generate with AI / PDF
            </Button>
            <Button
              onClick={() => setShowCreate(!showCreate)}
              className="bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Plus className="w-4 h-4 mr-2" /> Create Lecture MCQ Manually
            </Button>
          </div>

          {showCreate && (
            <Card className="bg-white dark:bg-slate-900 border-emerald-100 dark:border-emerald-900/50">
              <CardHeader>
                <CardTitle className="text-lg">Create Lecture Practice MCQ</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Lecture Title</label>
                      <Input name="title" required placeholder="e.g. Lecture 4: Thermodynamics Practice" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Topic / Subject</label>
                      <Input name="topic" placeholder="e.g. First Law of Thermodynamics" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Category</label>
                      <Input name="category" defaultValue="Lecture Practice MCQ" />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Duration (Minutes)</label>
                      <Input name="duration" type="number" defaultValue="30" required />
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-semibold">Total Marks</label>
                      <Input name="totalMarks" type="number" defaultValue="100" required />
                    </div>
                  </div>

                  <div className="border-t border-slate-200 dark:border-slate-800 pt-4 mt-4">
                    <h4 className="text-sm font-semibold mb-3">Target Audience (Leave empty for all)</h4>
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
                          {!faculty?.sectionsTaught?.length && (
                            <span className="text-xs text-slate-400">No sections assigned</span>
                          )}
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
                          {!faculty?.batchesTaught?.length && (
                            <span className="text-xs text-slate-400">No batches assigned</span>
                          )}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs text-slate-500 font-medium">Specific Students</label>
                        <div className="flex flex-col gap-2 max-h-32 overflow-y-auto p-2 border border-slate-200 rounded-md">
                          {myStudents.map((stu: any) => (
                            <label key={stu._id} className="flex items-center gap-2 text-sm">
                              <input
                                type="checkbox"
                                name="specificStudents"
                                value={stu._id}
                                className="rounded border-slate-300"
                              />
                              <span className="truncate" title={`${stu.name} (${stu.studentId})`}>
                                {stu.name}
                              </span>
                            </label>
                          ))}
                          {!myStudents.length && (
                            <span className="text-xs text-slate-400">No students found</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
                    <Button type="button" variant="outline" onClick={() => setShowCreate(false)}>
                      Cancel
                    </Button>
                    <Button type="submit" disabled={loading} className="bg-emerald-600 text-white hover:bg-emerald-700">
                      {loading ? 'Creating...' : 'Save Lecture Practice'}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          {practices.length === 0 ? (
            <div className="p-12 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
              No Lecture Practice MCQs created yet. Click &quot;AI Generator &amp; PDF MCQ&quot; or &quot;Create Lecture MCQ Manually&quot; to begin.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {practices.map((item) => (
                <div
                  key={item._id}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-slate-200 dark:border-slate-800 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-xl">
                      <MonitorPlay className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                        item.status === 'Published'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                          : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-2">
                    {item.title}
                  </h3>

                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                    {item.topic || item.category || 'Lecture Practice MCQ'}
                  </p>

                  <div className="flex flex-wrap gap-2 mb-6">
                    <span className="text-xs font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md">
                      {item.questions?.length || 0} Questions
                    </span>
                    {item.questionType && (
                      <span className="text-xs font-medium px-2 py-1 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-md">
                        {item.questionType}
                      </span>
                    )}
                    {item.tag && (
                      <span className="text-xs font-medium px-2 py-1 bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 rounded-md">
                        {item.tag}
                      </span>
                    )}
                    {item.sourceType === 'pdf' && (
                      <span className="text-xs font-medium px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-md">
                        PDF
                      </span>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 gap-2 flex-wrap">
                    <div className="flex flex-wrap gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => router.push(`/faculty/online-lecture-creation/${item._id}`)}
                        className="px-3"
                      >
                        <Edit className="w-4 h-4 mr-1" /> Edit
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openPlatformPractice(item)}
                        disabled={!item.questions?.length}
                        className="px-3 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                      >
                        <Play className="w-4 h-4 mr-1" /> Exam Platform
                      </Button>
                      <div className="relative" data-download-menu-root>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!item.questions?.length || Boolean(downloadingKey?.startsWith(`${item._id}:`))}
                          onClick={() =>
                            setOpenDownloadId((prev) => (prev === item._id ? null : item._id))
                          }
                          className="px-3 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                          {downloadingKey?.startsWith(`${item._id}:`) ? (
                            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                          ) : (
                            <Download className="w-4 h-4 mr-1" />
                          )}
                          Download
                          <ChevronDown className="w-3.5 h-3.5 ml-1 opacity-70" />
                        </Button>
                        {openDownloadId === item._id && (
                          <div className="absolute left-0 bottom-full mb-2 w-44 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-40">
                            <button
                              type="button"
                              onClick={() => handleDownloadPractice(item, 'pdf')}
                              className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-red-500" />
                              Download PDF (.pdf)
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadPractice(item, 'docx')}
                              className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-blue-600" />
                              Download Word (.docx)
                            </button>
                          </div>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleToggle(item._id, item.status)}
                        className={`px-3 ${
                          item.status === 'Published'
                            ? 'text-amber-600 hover:text-amber-700'
                            : 'text-emerald-600 hover:text-emerald-700'
                        }`}
                      >
                        {item.status === 'Published' ? (
                          <PowerOff className="w-4 h-4 mr-1" />
                        ) : (
                          <Power className="w-4 h-4 mr-1" />
                        )}
                        {item.status === 'Published' ? 'Unpublish' : 'Publish'}
                      </Button>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(item._id)}
                      className="text-red-500 hover:text-red-600 hover:bg-red-50 px-3"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Saved AI Lecture Slide Decks */}
          <div className="pt-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2">
                <Presentation className="w-5 h-5 text-violet-600" /> AI Lecture Slide Notes ({lectureNotes.length})
              </h3>
              <Button
                variant="outline"
                size="sm"
                onClick={() => switchTab('lecture')}
                className="border-violet-200 text-violet-600 hover:bg-violet-50"
              >
                <Plus className="w-4 h-4 mr-1" /> New AI Lecture Deck
              </Button>
            </div>

            {lectureNotes.length === 0 ? (
              <div className="p-8 text-center text-slate-500 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800">
                No AI Lecture slide decks created yet. Click &quot;AI Lecture&quot; tab to convert a PDF, PPT, DOCX, Image, or CLS file into teaching slides.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {lectureNotes.map((note) => (
                  <div
                    key={note._id}
                    className="bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-sm border border-violet-100 dark:border-violet-900/40 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="p-3 bg-violet-50 dark:bg-violet-900/30 rounded-xl">
                        <Presentation className="w-6 h-6 text-violet-600 dark:text-violet-400" />
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                          note.status === 'Published'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                            : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                        }`}
                      >
                        {note.status}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2 line-clamp-2">
                      {note.title}
                    </h3>

                    <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
                      {note.topic || note.subject || 'Slide-Wise AI Lecture Notes'}
                    </p>

                    <div className="flex flex-wrap gap-2 mb-6">
                      <span className="text-xs font-medium px-2 py-1 bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300 rounded-md">
                        {note.slides?.length || 0} Slides
                      </span>
                      {note.subject && (
                        <span className="text-xs font-medium px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-md">
                          {note.subject}
                        </span>
                      )}
                      {note.sourceFileName && (
                        <span className="text-xs font-medium px-2 py-1 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-md truncate max-w-[160px]">
                          {note.sourceFileName}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800 gap-2 flex-wrap">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openLectureSlides(note)}
                          disabled={!note.slides?.length}
                          className="px-3 text-violet-600 hover:text-violet-700 hover:bg-violet-50"
                        >
                          <Play className="w-4 h-4 mr-1" /> Open Slides
                        </Button>
                        <div className="relative" data-download-menu-root>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={!note.slides?.length || Boolean(downloadingKey?.startsWith(`lecture:${note._id}:`))}
                            onClick={() =>
                              setOpenDownloadId((prev) =>
                                prev === `lecture:${note._id}` ? null : `lecture:${note._id}`
                              )
                            }
                            className="px-3 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            {downloadingKey?.startsWith(`lecture:${note._id}:`) ? (
                              <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                            ) : (
                              <Download className="w-4 h-4 mr-1" />
                            )}
                            Download
                            <ChevronDown className="w-3.5 h-3.5 ml-1 opacity-70" />
                          </Button>
                          {openDownloadId === `lecture:${note._id}` && (
                            <div className="absolute left-0 bottom-full mb-2 w-44 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-40">
                              <button
                                type="button"
                                onClick={() => handleDownloadLecture(note, 'pdf')}
                                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                              >
                                <FileText className="w-3.5 h-3.5 text-red-500" />
                                Download PDF (.pdf)
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadLecture(note, 'docx')}
                                className="w-full px-3.5 py-2 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                              >
                                <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                                Download Word (.docx)
                              </button>
                            </div>
                          )}
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleToggleLectureStatus(note._id, note.status)}
                          className={`px-3 ${
                            note.status === 'Published'
                              ? 'text-amber-600 hover:text-amber-700'
                              : 'text-emerald-600 hover:text-emerald-700'
                          }`}
                        >
                          {note.status === 'Published' ? (
                            <PowerOff className="w-4 h-4 mr-1" />
                          ) : (
                            <Power className="w-4 h-4 mr-1" />
                          )}
                          {note.status === 'Published' ? 'Unpublish' : 'Publish'}
                        </Button>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDeleteLecture(note._id)}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50 px-3"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'ai' && (
        <Card className="bg-white dark:bg-slate-900 border-indigo-100 dark:border-indigo-900/50 shadow-sm max-w-2xl mx-auto">
          <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800/50">
            <CardTitle className="text-2xl text-indigo-900 dark:text-indigo-300">
              AI Content Generator
            </CardTitle>
            <p className="text-slate-500 text-sm">
              Generate Lecture Practice MCQs from a topic or upload a PDF, Image, PPT/PPTX, DOC/DOCX, or Text file to launch in the Exam Platform
            </p>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleAIGenerate} className="space-y-5">
              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                  Exam Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="examName"
                  required
                  placeholder="Enter Exam Name (e.g. JEE Main)"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Year <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="examYear"
                    required
                    placeholder="Enter Year (e.g. 2025)"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Total Question <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="numQuestions"
                    value={numQuestions}
                    onChange={(e) => setNumQuestions(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="" disabled>
                      Select Total Questions
                    </option>
                    <option value="5">5 Questions</option>
                    <option value="10">10 Questions</option>
                    <option value="20">20 Questions</option>
                    <option value="custom">Custom...</option>
                  </select>
                  {numQuestions === 'custom' && (
                    <input
                      type="number"
                      name="customNumQuestions"
                      placeholder="Enter Total Questions (1-100)"
                      min="1"
                      max="100"
                      required
                      className="w-full mt-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                  Platform Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="platformName"
                  required
                  placeholder="Enter Platform Name (e.g. GenZ Career Wing)"
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Subject <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="subject"
                    required
                    placeholder="Enter Subject (e.g. Physics)"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Topic <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="topicInput"
                    required
                    placeholder="Enter Topic (e.g. Mechanics)"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Question Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="questionType"
                    value={questionType}
                    onChange={(e) => setQuestionType(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="MCQ">MCQ</option>
                    <option value="Subjective">Subjective</option>
                    <option value="Mix">Mix (MCQ + Subjective)</option>
                    <option value="Custom">Custom...</option>
                  </select>
                  {questionType === 'Custom' && (
                    <input
                      type="text"
                      name="customQuestionType"
                      required
                      placeholder="Enter custom question type (e.g. Assertion-Reason, Numerical + MCQ)"
                      className="w-full mt-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Tag <span className="text-red-500">*</span>
                  </label>
                  <select
                    name="tagOption"
                    value={tagOption}
                    onChange={(e) => setTagOption(e.target.value)}
                    required
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none"
                  >
                    <option value="PYQ">PYQ</option>
                    <option value="Practice MCQ">Practice MCQ</option>
                    <option value="Mock Test">Mock Test</option>
                    <option value="Custom">Custom...</option>
                  </select>
                  {tagOption === 'Custom' && (
                    <input
                      type="text"
                      name="customTag"
                      required
                      placeholder="Enter custom tag (e.g. DPP, Crash Course)"
                      className="w-full mt-2 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-indigo-500 outline-none"
                    />
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5 text-slate-700 dark:text-slate-300">
                  Upload Lecture Material / File MCQ (Optional if using Prompt)
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDraggingFile(true)
                  }}
                  onDragLeave={(e) => {
                    e.preventDefault()
                    setIsDraggingFile(false)
                  }}
                  onDrop={(e) => {
                    e.preventDefault()
                    setIsDraggingFile(false)
                    const dropped = e.dataTransfer.files?.[0]
                    if (dropped) {
                      setSelectedFile(dropped)
                    }
                  }}
                  className={`relative rounded-xl border-2 border-dashed transition-colors ${
                    isDraggingFile
                      ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/30'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-indigo-400'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    id="lecture-material-upload"
                    type="file"
                    name="file"
                    accept=".pdf,image/*,.png,.jpg,.jpeg,.webp,.gif,.ppt,.pptx,.doc,.docx,.txt,.md,.csv,.xlsx,.xls,application/pdf,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/markdown,text/csv,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
                    onChange={(e) => {
                      const chosen = e.target.files?.[0] || null
                      setSelectedFile(chosen)
                    }}
                    className="sr-only"
                  />

                  {selectedFile ? (
                    <div className="flex items-center justify-between gap-3 px-4 py-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 dark:text-indigo-300 shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {(selectedFile.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <label
                          htmlFor="lecture-material-upload"
                          className="cursor-pointer text-xs font-semibold text-indigo-600 hover:text-indigo-700 px-2.5 py-1.5 rounded-md bg-indigo-50 dark:bg-indigo-900/30"
                        >
                          Change
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedFile(null)
                            if (fileInputRef.current) fileInputRef.current.value = ''
                          }}
                          aria-label="Remove uploaded file"
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="lecture-material-upload"
                      className="flex flex-col items-center justify-center gap-1.5 px-4 py-5 cursor-pointer text-center"
                    >
                      <div className="p-2.5 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400">
                        <FileUp className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        Click to upload or drag &amp; drop any lecture file
                      </p>
                      <p className="text-xs text-slate-500">
                        Supports PDF, Images (PNG, JPG, WEBP), PPT / PPTX, DOC / DOCX, TXT, MD, CSV, XLS / XLSX
                      </p>
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                  Prompt (Generate MCQs directly or add instructions for uploaded file)
                </label>
                <textarea
                  name="customPrompt"
                  rows={3}
                  placeholder="Enter your prompt to generate MCQs without a file (e.g. Generate 10 conceptual & numerical MCQs on Kinematics) or add extra instructions for the uploaded PDF/Image/PPT/DOCX/Text file..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-indigo-500 outline-none resize-y"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isGenerating}
                  className="w-full py-6 text-lg bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg"
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Generating Lecture Practice MCQ...
                    </>
                  ) : (
                    'Generate Lecture Practice MCQ'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {activeTab === 'lecture' && (
        <Card className="bg-white dark:bg-slate-900 border-violet-100 dark:border-violet-900/50 shadow-sm max-w-2xl mx-auto">
          <CardHeader className="bg-slate-50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800/50">
            <CardTitle className="text-2xl text-violet-900 dark:text-violet-300 flex items-center gap-2.5">
              <Presentation className="w-6 h-6 text-violet-600" /> AI Lecture (Slide-Wise Notes)
            </CardTitle>
            <p className="text-slate-500 text-sm">
              Upload any PDF, PPT/PPTX, DOC/DOCX, JPG/PNG, or CLS/CSV/XLS file (or enter a topic/prompt) to convert it into structured slide-wise lecture notes for live classroom teaching.
            </p>
          </CardHeader>
          <CardContent className="pt-6">
            <form onSubmit={handleLectureGenerate} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Lecture Title
                  </label>
                  <input
                    type="text"
                    name="title"
                    placeholder="e.g. Thermodynamics - Laws & Cycles"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Platform / Brand Name
                  </label>
                  <input
                    type="text"
                    name="platformName"
                    defaultValue="GenZ Career Wing"
                    placeholder="e.g. GenZ Career Wing"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Subject
                  </label>
                  <input
                    type="text"
                    name="subject"
                    placeholder="e.g. Physics"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Topic / Chapter
                  </label>
                  <input
                    type="text"
                    name="topic"
                    placeholder="e.g. Entropy & Carnot Engine"
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Number of Slides
                  </label>
                  <select
                    name="numSlides"
                    value={lectureNumSlides}
                    onChange={(e) => setLectureNumSlides(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-violet-500 outline-none"
                  >
                    <option value="6">6 Slides (Quick Overview)</option>
                    <option value="8">8 Slides (Standard Lecture)</option>
                    <option value="10">10 Slides (Detailed)</option>
                    <option value="12">12 Slides (Deep Dive)</option>
                    <option value="15">15 Slides (Full Chapter)</option>
                    <option value="custom">Custom...</option>
                  </select>
                </div>
              </div>

              {lectureNumSlides === 'custom' && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                    Custom Slide Count (3 - 25)
                  </label>
                  <input
                    type="number"
                    name="customNumSlides"
                    min={3}
                    max={25}
                    defaultValue={8}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-violet-500 outline-none"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                  Upload Lecture Material (PDF, PPT, DOCX, JPG/PNG, CLS, CSV, XLS, TXT)
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault()
                    setIsDraggingLectureFile(true)
                  }}
                  onDragLeave={() => setIsDraggingLectureFile(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setIsDraggingLectureFile(false)
                    const dropped = e.dataTransfer.files?.[0]
                    if (dropped) {
                      setLectureFile(dropped)
                      if (lectureFileInputRef.current) {
                        const dt = new DataTransfer()
                        dt.items.add(dropped)
                        lectureFileInputRef.current.files = dt.files
                      }
                    }
                  }}
                  className={`relative rounded-xl border-2 border-dashed transition-colors ${
                    isDraggingLectureFile
                      ? 'border-violet-500 bg-violet-50/70 dark:bg-violet-950/30'
                      : 'border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 hover:border-violet-400'
                  }`}
                >
                  <input
                    ref={lectureFileInputRef}
                    id="lecture-slides-upload"
                    type="file"
                    name="file"
                    accept=".pdf,.ppt,.pptx,.doc,.docx,.jpg,.jpeg,.png,.webp,.gif,.xls,.xlsx,.csv,.cls,.txt,.md,application/pdf,image/*,application/vnd.ms-powerpoint,application/vnd.openxmlformats-officedocument.presentationml.presentation,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,text/csv"
                    onChange={(e) => setLectureFile(e.target.files?.[0] || null)}
                    className="sr-only"
                  />
                  {lectureFile ? (
                    <div className="flex items-center justify-between gap-3 px-4 py-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="p-2 rounded-lg bg-violet-100 dark:bg-violet-900/40 text-violet-600 dark:text-violet-300 shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                            {lectureFile.name}
                          </p>
                          <p className="text-xs text-slate-500">
                            {(lectureFile.size / 1024).toFixed(1)} KB
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <label
                          htmlFor="lecture-slides-upload"
                          className="cursor-pointer text-xs font-semibold text-violet-600 hover:text-violet-700 px-2.5 py-1.5 rounded-md bg-violet-50 dark:bg-violet-900/30"
                        >
                          Change
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setLectureFile(null)
                            if (lectureFileInputRef.current) lectureFileInputRef.current.value = ''
                          }}
                          aria-label="Remove uploaded lecture file"
                          className="p-1.5 rounded-md text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="lecture-slides-upload"
                      className="flex flex-col items-center justify-center gap-1.5 px-4 py-5 cursor-pointer text-center"
                    >
                      <div className="p-2.5 rounded-full bg-violet-50 dark:bg-violet-900/30 text-violet-600 dark:text-violet-400">
                        <FileUp className="w-5 h-5" />
                      </div>
                      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                        Click to upload or drag &amp; drop lecture file
                      </p>
                      <p className="text-xs text-slate-500">
                        Supports PDF, PPT / PPTX, DOC / DOCX, JPG / PNG, CLS, CSV, XLS / XLSX, TXT
                      </p>
                    </label>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-slate-700 dark:text-slate-300">
                  Teaching Prompt / Slide Instructions (Optional if file uploaded)
                </label>
                <textarea
                  name="customPrompt"
                  rows={3}
                  placeholder="Describe how you want the slides structured (e.g. Explain concepts step-by-step with real-world examples, formulas, and teaching notes for B.Tech students)..."
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-violet-500 outline-none resize-y"
                />
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isGeneratingLecture}
                  className="w-full py-6 text-lg bg-violet-600 hover:bg-violet-700 text-white rounded-xl shadow-lg"
                >
                  {isGeneratingLecture ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" /> Converting into Slide-Wise Lecture Notes...
                    </>
                  ) : (
                    'Generate Slide-Wise AI Lecture'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
