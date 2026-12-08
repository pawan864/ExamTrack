'use client'

import { useState } from 'react'
import { Plus, X, FileText, Download, Trash2, Image as ImageIcon, Eye, CheckCircle2, Circle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { SyllabusForm } from './SyllabusForm'
import { deleteSyllabus, toggleDayWiseStatus } from './actions'
import { updateUrlQuery } from '@/lib/url-state'

export function SyllabusClient({
  initialSyllabi,
  initialTab = 'full',
}: {
  initialSyllabi: any[]
  initialTab?: 'full' | 'pending' | 'completed'
}) {
  const [syllabi, setSyllabi] = useState(initialSyllabi)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [viewFile, setViewFile] = useState<{url: string, type: string, name: string} | null>(null)
  const [activeTab, setActiveTab] = useState<'full' | 'pending' | 'completed'>(initialTab)

  const switchTab = (tab: 'full' | 'pending' | 'completed') => {
    setActiveTab(tab)
    updateUrlQuery({ tab: tab === 'full' ? null : tab })
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this syllabus?')) return
    await deleteSyllabus(id)
    setSyllabi(s => s.filter(x => x._id !== id))
  }

  const handleToggleDay = async (syllabusId: string, dayId: string, currentStatus: boolean) => {
    // Optimistic UI update
    setSyllabi(s => s.map(sy => {
      if (sy._id === syllabusId && sy.dayWisePlan) {
        return {
          ...sy,
          dayWisePlan: sy.dayWisePlan.map((d: any) => d._id === dayId ? { ...d, isCompleted: !currentStatus } : d)
        }
      }
      return sy
    }))
    // Server update
    await toggleDayWiseStatus(syllabusId, dayId, !currentStatus)
  }

  // Calculate global dates to sync "Day X" numbering across ALL cards!
  // This ensures that if the user started on Aug 26 (Day 1), a new syllabus on Aug 27 will correctly say Day 2.
  const allDayWiseDates = syllabi
    .flatMap(s => s.dayWisePlan || [])
    .map((d: any) => d.date)
    .filter(Boolean);
  const globalUniqueSortedDates = Array.from(new Set(allDayWiseDates))
    .sort((a: any, b: any) => new Date(a).getTime() - new Date(b).getTime());

  const filteredSyllabi = syllabi.filter(syllabus => {
    const isDayWise = syllabus.dayWisePlan && syllabus.dayWisePlan.length > 0;
    
    if (activeTab === 'full') {
      return !isDayWise; // Show PDFs and Written Text
    }
    
    if (activeTab === 'pending') {
      return isDayWise && syllabus.dayWisePlan.some((d: any) => !d.isCompleted);
    }
    
    if (activeTab === 'completed') {
      return isDayWise && syllabus.dayWisePlan.every((d: any) => d.isCompleted);
    }
    
    return true;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto relative">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-end border-b border-slate-200 dark:border-slate-800 pb-4 gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Syllabus Tracker</h1>
          <p className="text-slate-500 mt-1">Upload files or write your own syllabus for each subject.</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white shadow hover:shadow-md transition-all duration-200 dark:bg-blue-600 dark:hover:bg-blue-500 shrink-0">
          <Plus className="w-4 h-4 mr-2" /> Add Syllabus
        </Button>
      </div>
      
      {/* Tabs */}
      <div className="flex p-1 bg-slate-100 dark:bg-slate-900 rounded-lg w-full sm:w-fit">
        <button 
          onClick={() => switchTab('full')}
          className={`flex-1 sm:flex-none px-6 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'full' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'}`}
        >
          Full Syllabus
        </button>
        <button 
          onClick={() => switchTab('pending')}
          className={`flex-1 sm:flex-none px-6 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'pending' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'}`}
        >
          Pending Plans
        </button>
        <button 
          onClick={() => switchTab('completed')}
          className={`flex-1 sm:flex-none px-6 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'completed' ? 'bg-white dark:bg-slate-800 shadow-sm text-blue-600' : 'text-slate-500 hover:text-slate-900 dark:hover:text-slate-300'}`}
        >
          Completed
        </button>
      </div>

      {/* View File Modal */}
      {viewFile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <div className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm" onClick={() => setViewFile(null)} />
          <div className="relative w-full max-w-5xl h-[85vh] bg-white dark:bg-slate-950 shadow-2xl rounded-2xl flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
              <h2 className="font-bold truncate pr-4">{viewFile.name || 'Document Viewer'}</h2>
              <button onClick={() => setViewFile(null)} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 bg-white dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-auto bg-slate-100/50 dark:bg-slate-900 p-4 flex items-center justify-center">
              {viewFile.type?.includes('image') ? (
                <img src={viewFile.url} alt="Syllabus" className="max-w-full max-h-full object-contain rounded-lg shadow-sm" />
              ) : (
                <iframe src={viewFile.url} className="w-full h-full rounded-lg bg-white shadow-sm" title="PDF Viewer" />
              )}
            </div>
          </div>
        </div>
      )}

      {/* Slide-over Form Drawer */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity" onClick={() => setIsFormOpen(false)} />
          <div className="relative w-full max-w-2xl h-full bg-white dark:bg-slate-950 shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-300 border-l border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
              <div>
                <h2 className="text-lg font-bold">Add New Syllabus</h2>
                <p className="text-sm text-slate-500">Upload a PDF/Image or write it manually.</p>
              </div>
              <button onClick={() => setIsFormOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 bg-white dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <SyllabusForm onSuccess={() => {
                setIsFormOpen(false)
                window.location.reload()
              }} />
            </div>
          </div>
        </div>
      )}

      {filteredSyllabi.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/20 text-slate-500">
          {activeTab === 'full' && "You haven't added any Full Syllabi (PDFs or written notes) yet."}
          {activeTab === 'pending' && "You have no pending day-wise plans!"}
          {activeTab === 'completed' && "You haven't completed any day-wise plans yet. Keep studying!"}
          <br/>
          <button onClick={() => setIsFormOpen(true)} className="text-blue-600 font-medium mt-2 hover:underline">Add a new syllabus</button>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-4">
          {filteredSyllabi.map((syllabus) => {
            const isDayWise = syllabus.dayWisePlan && syllabus.dayWisePlan.length > 0;
            const isFullyCompleted = isDayWise && syllabus.dayWisePlan.every((d: any) => d.isCompleted);
            
            let dateRange = '';
            
            if (isDayWise) {
              const dates = syllabus.dayWisePlan.map((d: any) => new Date(d.date).getTime()).filter((t: number) => !isNaN(t));
              if (dates.length > 0) {
                const minTime = Math.min(...dates);
                const maxTime = Math.max(...dates);
                const minDate = new Date(minTime).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
                const maxDate = new Date(maxTime).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
                dateRange = minDate === maxDate ? minDate : `${minDate} - ${maxDate}`;
              }
            }

            return (
              <div key={syllabus._id} className="border border-slate-200 dark:border-slate-800 rounded-xl p-5 bg-white dark:bg-slate-900/50 hover:shadow-md transition-shadow relative group">
                <button 
                  onClick={() => handleDelete(syllabus._id)}
                  className="absolute top-4 right-4 text-slate-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Trash2 className="w-4 h-4" />
                </button>

                <div className="mb-3">
                  <span className="text-xs font-bold px-2 py-1 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 uppercase tracking-wider">
                    {syllabus.examName} • {syllabus.subject}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">{syllabus.title}</h3>
                
                {isDayWise && (
                  <div className="flex gap-2 mb-4">
                    <span className={`text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wider flex items-center gap-1 ${
                      isFullyCompleted 
                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
                        : 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400'
                    }`}>
                      {isFullyCompleted ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                      {isFullyCompleted ? 'Completed' : 'Pending'}
                    </span>
                    {dateRange && (
                      <span className="text-xs font-medium px-2 py-1 rounded-md bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 flex items-center gap-1">
                        📅 {dateRange}
                      </span>
                    )}
                  </div>
                )}
                
                {isDayWise ? (
                  <div className="mt-2 space-y-2 max-h-[250px] overflow-y-auto custom-scrollbar pr-2 border-t border-slate-100 dark:border-slate-800 pt-4">
                    {syllabus.dayWisePlan.map((day: any, index: number) => {
                      // Find which logical day this is globally across all syllabi
                      const dateIndex = globalUniqueSortedDates.indexOf(day.date);
                      const dayNumber = dateIndex !== -1 ? dateIndex + 1 : index + 1;

                      return (
                        <div key={day._id} className="flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-800 rounded-lg">
                          <div className="flex-1 min-w-0 pr-4">
                            <div className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-0.5">
                              Day {dayNumber} • {new Date(day.date).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                            <div className={`text-sm font-medium truncate ${day.isCompleted ? 'text-slate-400 dark:text-slate-500' : 'text-slate-700 dark:text-slate-200'}`}>
                              {day.topic}
                            </div>
                          </div>
                          <button 
                            onClick={() => handleToggleDay(syllabus._id, day._id, day.isCompleted)}
                            className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                              day.isCompleted 
                                ? 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400' 
                                : 'bg-slate-200 text-slate-600 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {day.isCompleted ? (
                              <><CheckCircle2 className="w-3.5 h-3.5" /> Completed</>
                            ) : (
                              <><Circle className="w-3.5 h-3.5" /> Mark Done</>
                            )}
                          </button>
                        </div>
                      )
                    })}
                </div>
              ) : syllabus.fileUrl ? (
                <div className="mt-4 p-4 border border-slate-100 dark:border-slate-800 rounded-lg bg-slate-50 dark:bg-slate-950/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3 overflow-hidden">
                    {syllabus.fileType?.includes('image') ? (
                      <div className="bg-purple-100 text-purple-600 p-2 rounded-lg shrink-0">
                        <ImageIcon className="w-5 h-5" />
                      </div>
                    ) : (
                      <div className="bg-red-100 text-red-600 p-2 rounded-lg shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                    )}
                    <span className="text-sm font-medium truncate max-w-[150px]">{syllabus.fileName || 'Uploaded Document'}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 shrink-0">
                    <button 
                      onClick={() => setViewFile({ url: syllabus.fileUrl, type: syllabus.fileType || '', name: syllabus.fileName || '' })}
                      className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-md font-medium transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" /> View
                    </button>
                    <a 
                      href={syllabus.fileUrl} 
                      download={syllabus.fileName || 'Syllabus_Document'}
                      className="flex items-center gap-1.5 text-xs text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-900 px-3 py-1.5 rounded-md font-medium transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </a>
                  </div>
                </div>
              ) : (
                <div className="mt-4 text-sm text-slate-600 dark:text-slate-400 whitespace-pre-wrap max-h-[150px] overflow-y-auto custom-scrollbar p-3 bg-slate-50 dark:bg-slate-950/50 rounded-lg border border-slate-100 dark:border-slate-800">
                  {syllabus.content}
                </div>
              )}
            </div>
          )})}
        </div>
      )}
    </div>
  )
}
