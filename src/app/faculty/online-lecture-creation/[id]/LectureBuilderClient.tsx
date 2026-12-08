'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Plus, Trash2, Save, Play, Download, ChevronDown, FileText, Loader2 } from 'lucide-react'
import { addLectureQuestion, deleteLectureQuestion } from '../actions'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { ExamPlatformPlayer } from '@/components/exam/ExamPlatformPlayer'
import { updateUrlQuery } from '@/lib/url-state'
import { downloadQuestionsAsDocx, downloadQuestionsAsPdf } from '@/lib/export-questions'

export default function LectureBuilderClient({
  practice,
  initialShowPlatform = false,
}: {
  practice: any
  initialShowPlatform?: boolean
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [showPlatform, setShowPlatform] = useState(
    Boolean(initialShowPlatform && practice.questions?.length)
  )
  const [downloadMenuOpen, setDownloadMenuOpen] = useState(false)
  const [isExporting, setIsExporting] = useState(false)

  useEffect(() => {
    if (!downloadMenuOpen) return
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null
      if (!target?.closest('[data-builder-download-root]')) {
        setDownloadMenuOpen(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDownloadMenuOpen(false)
    }
    document.addEventListener('pointerdown', handleOutside, true)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', handleOutside, true)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [downloadMenuOpen])

  const handleDownload = async (format: 'pdf' | 'docx') => {
    if (!practice.questions?.length) return
    setDownloadMenuOpen(false)
    setIsExporting(true)
    try {
      if (format === 'pdf') {
        await downloadQuestionsAsPdf(practice)
      } else {
        downloadQuestionsAsDocx(practice)
      }
    } catch (err: any) {
      alert(err?.message || `Failed to download ${format.toUpperCase()}`)
    } finally {
      setIsExporting(false)
    }
  }

  const openPlatform = () => {
    setShowPlatform(true)
    updateUrlQuery({ play: '1' })
  }

  const closePlatform = () => {
    setShowPlatform(false)
    updateUrlQuery({ play: null })
  }

  const [questionText, setQuestionText] = useState('')
  const [options, setOptions] = useState(['', '', '', ''])
  const [correctIndex, setCorrectIndex] = useState(0)
  const [marks, setMarks] = useState(1)

  const handleAddOption = () => setOptions([...options, ''])
  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return
    setOptions(options.filter((_, i) => i !== index))
    if (correctIndex === index) setCorrectIndex(0)
    else if (correctIndex > index) setCorrectIndex(correctIndex - 1)
  }

  const handleOptionChange = (index: number, val: string) => {
    const newOptions = [...options]
    newOptions[index] = val
    setOptions(newOptions)
  }

  const handleSaveQuestion = async () => {
    if (!questionText.trim()) return alert('Question text is required')
    if (options.some((o) => !o.trim())) return alert('All options must be filled')

    setLoading(true)
    await addLectureQuestion(practice._id, {
      questionText,
      options,
      correctOptionIndex: correctIndex,
      marks,
    })
    setLoading(false)
    setShowForm(false)
    setQuestionText('')
    setOptions(['', '', '', ''])
    setCorrectIndex(0)
    setMarks(1)
    router.refresh()
  }

  const handleDelete = async (questionId: string) => {
    if (!confirm('Delete this question?')) return
    await deleteLectureQuestion(practice._id, questionId)
    router.refresh()
  }

  if (showPlatform) {
    const mappedQuestions = (practice.questions || []).map((q: any) => {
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
        title={practice.title}
        brandTitle={practice.platformName || 'GenZ Career Wing'}
        examLabel={practice.examLabel || practice.category || 'Lecture Practice MCQ'}
        subject={practice.subject || ''}
        topic={practice.topic || practice.title}
        tag={practice.tag || ''}
        questionType={practice.questionType || ''}
        subtitle="Lecture Practice MCQ"
        durationMinutes={practice.durationMinutes || 30}
        questions={mappedQuestions}
        onExit={closePlatform}
        exitLabel="Back to Question Builder"
        storageKey={`exam_platform_builder_${practice._id}`}
      />
    )
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-4">
          <Link href="/faculty/online-lecture-creation">
            <Button variant="outline" size="sm" className="w-10 h-10 p-0 rounded-full">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h2 className="text-[28px] font-bold text-slate-800 dark:text-white">{practice.title}</h2>
            <p className="text-[15px] text-slate-500 mt-1">
              Status:{' '}
              <span className={practice.status === 'Published' ? 'text-emerald-600 font-semibold' : 'text-slate-600 font-semibold'}>
                {practice.status}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="relative" data-builder-download-root>
            <Button
              variant="outline"
              disabled={!practice.questions?.length || isExporting}
              onClick={() => setDownloadMenuOpen((p) => !p)}
              className="text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700"
            >
              {isExporting ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Download
              <ChevronDown className="w-4 h-4 ml-1.5 opacity-70" />
            </Button>
            {downloadMenuOpen && (
              <div className="absolute right-0 top-full mt-2 w-48 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-xl py-1.5 z-40">
                <button
                  type="button"
                  onClick={() => handleDownload('pdf')}
                  className="w-full px-4 py-2 text-left text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-red-500" />
                  Download PDF (.pdf)
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload('docx')}
                  className="w-full px-4 py-2 text-left text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2 cursor-pointer"
                >
                  <FileText className="w-4 h-4 text-blue-600" />
                  Download Word (.docx)
                </button>
              </div>
            )}
          </div>
          <Button
            variant="outline"
            disabled={!practice.questions?.length}
            onClick={openPlatform}
            className="text-indigo-600 border-indigo-200 hover:bg-indigo-50"
          >
            <Play className="w-4 h-4 mr-2" /> Open Exam Platform
          </Button>
        </div>
      </div>

      <div className="flex justify-between items-center mt-6">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">
          Lecture Practice MCQs ({practice.questions?.length || 0})
        </h3>
        <Button onClick={() => setShowForm(!showForm)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="w-4 h-4 mr-2" /> Add Question
        </Button>
      </div>

      {showForm && (
        <Card className="bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-900/50">
          <CardHeader>
            <CardTitle className="text-lg">New Practice Question</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Question Text</label>
              <textarea
                className="w-full bg-[#f9fafb] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[100px]"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="Enter your question here..."
              />
            </div>

            <div className="space-y-3">
              <label className="text-sm font-semibold">Options (Select the radio button for the correct answer)</label>
              {options.map((opt, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="correctOption"
                    checked={correctIndex === idx}
                    onChange={() => setCorrectIndex(idx)}
                    className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                  />
                  <Input
                    value={opt}
                    onChange={(e) => handleOptionChange(idx, e.target.value)}
                    placeholder={`Option ${idx + 1}`}
                    className="flex-1"
                  />
                  {options.length > 2 && (
                    <Button type="button" variant="ghost" size="sm" onClick={() => handleRemoveOption(idx)} className="text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={handleAddOption} className="mt-2">
                <Plus className="w-4 h-4 mr-1" /> Add Option
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="space-y-2">
                <label className="text-sm font-semibold">Marks</label>
                <Input type="number" min="1" value={marks} onChange={(e) => setMarks(Number(e.target.value))} />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
              <Button onClick={handleSaveQuestion} disabled={loading} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                <Save className="w-4 h-4 mr-2" /> {loading ? 'Saving...' : 'Save Question'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {practice.questions?.map((q: any, i: number) => (
          <Card key={q._id || i} className="bg-white dark:bg-slate-900">
            <CardContent className="p-6">
              <div className="flex justify-between items-start gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-emerald-100 text-emerald-700 font-bold px-2.5 py-0.5 rounded text-xs">
                      Q{i + 1}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{q.marks || 1} Marks</span>
                  </div>
                  <p className="font-medium text-slate-800 dark:text-slate-200 text-base mb-4">{q.questionText}</p>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {q.options?.map((opt: string, optIdx: number) => (
                      <div
                        key={optIdx}
                        className={`p-3 rounded-lg border text-sm flex items-center gap-2 ${
                          q.correctOptionIndex === optIdx
                            ? 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/20 dark:border-emerald-800 dark:text-emerald-300 font-medium'
                            : 'bg-slate-50 border-slate-100 text-slate-600 dark:bg-slate-800/50 dark:border-slate-800 dark:text-slate-400'
                        }`}
                      >
                        <span className="font-bold">{String.fromCharCode(65 + optIdx)}.</span> {opt}
                      </div>
                    ))}
                  </div>
                </div>
                <Button variant="ghost" size="sm" onClick={() => handleDelete(q._id)} className="text-red-500 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {(!practice.questions || practice.questions.length === 0) && (
          <div className="p-12 text-center text-slate-400 bg-white dark:bg-slate-900 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
            No questions added yet. Click &quot;Add Question&quot; above to start building your practice set.
          </div>
        )}
      </div>
    </div>
  )
}
