'use client'

import { useState } from 'react'
import { Plus, UploadCloud, FileText, CheckCircle2, Calendar, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createSyllabus } from './actions'

export function SyllabusForm({ onSuccess }: { onSuccess?: () => void }) {
  const [mode, setMode] = useState<'write' | 'upload' | 'daywise'>('write')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  
  const [days, setDays] = useState([{ date: '', topic: '' }])

  const addDay = () => setDays([...days, { date: '', topic: '' }])
  const removeDay = (index: number) => {
    if (days.length === 1) return
    setDays(days.filter((_, i) => i !== index))
  }
  const updateDay = (index: number, field: 'date' | 'topic', value: string) => {
    const newDays = [...days]
    newDays[index][field] = value
    setDays(newDays)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 100 * 1024 * 1024) {
      alert("File is too large! Please upload a file smaller than 100MB.")
      return
    }

    setSelectedFile(file)
  }

  const handleSubmit = async (formData: FormData) => {
    try {
      const examName = formData.get('examName') as string
      const subject = formData.get('subject') as string
      const title = formData.get('title') as string
      
      if (!examName || !subject || !title) {
        alert("Please fill in Exam Name, Subject, and Syllabus Title before saving!")
        return
      }

      if (mode === 'write' && !formData.get('content')) {
        alert("Please write your syllabus content before saving!")
        return
      }

      if (mode === 'daywise') {
        if (days.some(d => !d.date || !d.topic)) {
          alert("Please fill all dates and topics in your Day-Wise Plan!")
          return
        }
        formData.append('dayWiseData', JSON.stringify(days))
      }

      let uploadedFileUrl = ''
      
      if (mode === 'upload') {
        if (!selectedFile) {
          alert("Please select a file to upload!")
          return
        }
        
        setIsUploading(true)
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: {
            'X-File-Name': selectedFile.name,
            'Content-Type': selectedFile.type || 'application/octet-stream'
          },
          body: selectedFile
        })
        
        const data = await res.json()
        if (!res.ok) {
          setIsUploading(false)
          throw new Error(data.error || 'Upload failed')
        }
        
        uploadedFileUrl = data.fileUrl
        formData.append('fileUrl', uploadedFileUrl)
        formData.append('fileName', selectedFile.name)
        formData.append('fileType', selectedFile.type)
      }

      await createSyllabus(formData)
      if (onSuccess) onSuccess()
    } catch (e: any) {
      alert("Failed to save syllabus: " + e.message)
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <form action={handleSubmit} className="space-y-6" noValidate>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Exam Name</label>
          <input 
            name="examName" 
            placeholder="e.g. SSC CGL"
            className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium">Subject</label>
          <input 
            name="subject" 
            placeholder="e.g. Mathematics"
            className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Syllabus Title</label>
        <input 
          name="title" 
          placeholder="e.g. Quantitative Aptitude Complete Syllabus"
          className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
        />
      </div>

      <div className="space-y-3 pt-2">
        <label className="text-sm font-medium">How do you want to add the syllabus?</label>
        <div className="flex gap-2 p-1 bg-slate-100 dark:bg-slate-900 rounded-lg">
          <button 
            type="button"
            onClick={() => setMode('write')}
            className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 ${mode === 'write' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'}`}
          >
            <FileText className="w-4 h-4" /> Write
          </button>
          <button 
            type="button"
            onClick={() => setMode('daywise')}
            className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 ${mode === 'daywise' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'}`}
          >
            <Calendar className="w-4 h-4" /> Day-Wise
          </button>
          <button 
            type="button"
            onClick={() => setMode('upload')}
            className={`flex-1 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors flex items-center justify-center gap-1.5 ${mode === 'upload' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'}`}
          >
            <UploadCloud className="w-4 h-4" /> Upload
          </button>
        </div>
      </div>

      {mode === 'write' && (
        <div className="space-y-2 animate-in fade-in duration-300">
          <textarea 
            name="content" 
            placeholder="Type or paste your syllabus topics here..."
            className="w-full flex min-h-[250px] rounded-md border border-slate-200 bg-white px-4 py-3 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 custom-scrollbar"
          />
          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow hover:shadow-md transition-all duration-200 dark:bg-blue-600 dark:hover:bg-blue-500 mt-4">
            <Plus className="w-4 h-4 mr-2" /> Save Syllabus
          </Button>
        </div>
      )}

      {mode === 'daywise' && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-xl border border-slate-200 dark:border-slate-800 space-y-3 max-h-[300px] overflow-y-auto custom-scrollbar">
            {days.map((day, index) => (
              <div key={index} className="flex gap-2 items-start">
                <input 
                  type="date"
                  value={day.date}
                  onChange={e => updateDay(index, 'date', e.target.value)}
                  className="flex h-10 w-[140px] shrink-0 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950"
                />
                <input 
                  type="text"
                  placeholder="Topic to study..."
                  value={day.topic}
                  onChange={e => updateDay(index, 'topic', e.target.value)}
                  className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-700 dark:bg-slate-950"
                />
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => removeDay(index)}
                  disabled={days.length === 1}
                  className="shrink-0 text-slate-400 hover:text-red-500"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
          <Button type="button" variant="outline" onClick={addDay} className="w-full border-dashed border-2">
            <Plus className="w-4 h-4 mr-2" /> Add Another Day
          </Button>
          <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow hover:shadow-md transition-all duration-200 dark:bg-blue-600 dark:hover:bg-blue-500 mt-4">
            <Plus className="w-4 h-4 mr-2" /> Save Day-Wise Syllabus
          </Button>
        </div>
      )}

      {mode === 'upload' && (
        <div className="border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl p-8 bg-slate-50 dark:bg-slate-900/20 animate-in fade-in duration-300">
          {!selectedFile ? (
            <div className="space-y-4">
              <div className="text-center font-medium text-slate-700 dark:text-slate-300">
                Step 1: Choose a PDF or Image from your laptop ⬇️
              </div>
              <div className="flex items-center justify-center w-full">
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-slate-300 border-dashed rounded-lg cursor-pointer bg-white hover:bg-slate-50 dark:bg-slate-950 dark:border-slate-700 dark:hover:border-slate-600">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <UploadCloud className="w-8 h-8 mb-2 text-slate-500" />
                    <p className="mb-2 text-sm text-slate-500"><span className="font-semibold">Click to browse</span> or drag and drop</p>
                    <p className="text-xs text-slate-400">PDF, JPG, PNG (Max 100MB)</p>
                  </div>
                  <input type="file" className="hidden" accept="application/pdf,image/*" onChange={handleFileChange} />
                </label>
              </div>
              <Button type="button" disabled className="w-full bg-slate-200 text-slate-400 dark:bg-slate-800 mt-4">
                Step 2: Save Syllabus (Waiting for file...)
              </Button>
            </div>
          ) : (
            <div className="text-center space-y-4">
              <div className="mx-auto w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <p className="font-medium text-slate-900 dark:text-white">File Ready for Database!</p>
                <p className="text-sm text-slate-500 mt-1">{selectedFile.name}</p>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={() => setSelectedFile(null)} className="mt-2">
                Remove & Choose Different File
              </Button>
              <Button type="submit" disabled={isUploading} className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow hover:shadow-md transition-all duration-200 dark:bg-blue-600 dark:hover:bg-blue-500 mt-4">
                <Plus className="w-4 h-4 mr-2" /> {isUploading ? 'Uploading File...' : 'Step 2: Save Syllabus'}
              </Button>
            </div>
          )}
        </div>
      )}
    </form>
  )
}
