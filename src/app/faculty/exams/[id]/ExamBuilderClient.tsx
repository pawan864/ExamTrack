'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft, Plus, Trash2, Save } from 'lucide-react'
import { addQuestion, deleteQuestion } from './actions'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function ExamBuilderClient({ assessment }: { assessment: any }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showForm, setShowForm] = useState(false)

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
    if (options.some(o => !o.trim())) return alert('All options must be filled')
    
    setLoading(true)
    await addQuestion(assessment._id, {
      questionText,
      options,
      correctOptionIndex: correctIndex,
      marks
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
    await deleteQuestion(assessment._id, questionId)
    router.refresh()
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center gap-4">
        <Link href="/faculty/exams">
          <Button variant="outline" size="sm" className="w-10 h-10 p-0 rounded-full">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h2 className="text-[28px] font-bold text-slate-800 dark:text-white">{assessment.title}</h2>
          <p className="text-[15px] text-slate-500 mt-1">Status: <span className={assessment.status === 'Published' ? 'text-emerald-600 font-semibold' : 'text-slate-600 font-semibold'}>{assessment.status}</span></p>
        </div>
      </div>

      <div className="flex justify-between items-center mt-6">
        <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Questions ({assessment.questions?.length || 0})</h3>
        <Button onClick={() => setShowForm(!showForm)} className="bg-emerald-600 hover:bg-emerald-700 text-white">
          <Plus className="w-4 h-4 mr-2" /> Add Question
        </Button>
      </div>

      {showForm && (
        <Card className="bg-white dark:bg-slate-900 border-emerald-200 dark:border-emerald-900/50">
          <CardHeader>
            <CardTitle className="text-lg">New Question</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Question Text</label>
              <textarea 
                className="w-full bg-[#f9fafb] dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-emerald-500 min-h-[100px]"
                value={questionText}
                onChange={e => setQuestionText(e.target.value)}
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
                    onChange={e => handleOptionChange(idx, e.target.value)} 
                    placeholder={`Option ${idx + 1}`} 
                    className="flex-1"
                  />
                  {options.length > 2 && (
                    <Button variant="outline" size="sm" onClick={() => handleRemoveOption(idx)} className="text-red-500 px-3">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button type="button" variant="outline" size="sm" onClick={handleAddOption} className="mt-2 text-emerald-600 border-emerald-200 hover:bg-emerald-50">
                + Add Option
              </Button>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-sm font-semibold">Marks</label>
              <Input type="number" value={marks} onChange={e => setMarks(Number(e.target.value))} className="w-32" min={1} />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="button" onClick={handleSaveQuestion} disabled={loading} className="bg-emerald-600 text-white">
                <Save className="w-4 h-4 mr-2" /> {loading ? 'Saving...' : 'Save Question'}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="space-y-4">
        {assessment.questions?.map((q: any, i: number) => (
          <Card key={q._id} className="bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800">
            <CardContent className="p-6 relative">
              <div className="absolute top-6 right-6">
                <Button variant="outline" size="sm" onClick={() => handleDelete(q._id)} className="text-red-500 hover:text-red-600 hover:bg-red-50">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-slate-500 shrink-0">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <h4 className="text-base font-medium text-slate-800 dark:text-slate-200 mb-4 whitespace-pre-wrap pr-12">{q.questionText}</h4>
                  <div className="space-y-2">
                    {q.options.map((opt: string, optIdx: number) => (
                      <div key={optIdx} className={`p-3 rounded-md border text-sm ${
                        optIdx === q.correctOptionIndex 
                          ? 'bg-emerald-50 dark:bg-emerald-900/20 border-emerald-200 dark:border-emerald-800/50 font-medium text-emerald-800 dark:text-emerald-300' 
                          : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400'
                      }`}>
                        {opt} {optIdx === q.correctOptionIndex && '(Correct)'}
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 text-xs font-semibold text-slate-400">
                    Marks: {q.marks}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {assessment.questions?.length === 0 && !showForm && (
          <div className="text-center py-12 text-slate-500 bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-300 dark:border-slate-700">
            No questions added yet. Click "Add Question" above.
          </div>
        )}
      </div>
    </div>
  )
}
