'use client'

import { useState, useMemo, useEffect } from 'react'
import { allocateFaculty, allocateStudent } from './actions'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Users2, GraduationCap, Loader2, Search, Filter, CheckCircle2, Layers } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

export default function AllocationClient({ 
  initialFaculties, 
  initialStudents 
}: { 
  initialFaculties: any[], 
  initialStudents: any[] 
}) {
  const [faculties, setFaculties] = useState(initialFaculties)
  const [students, setStudents] = useState(initialStudents)
  
  // Sync state when server props change due to revalidatePath
  useEffect(() => {
    setFaculties(initialFaculties)
  }, [initialFaculties])

  useEffect(() => {
    setStudents(initialStudents)
  }, [initialStudents])
  
  const [loadingId, setLoadingId] = useState<string | null>(null)
  
  // Search state
  const [facultySearch, setFacultySearch] = useState('')
  const [studentSearch, setStudentSearch] = useState('')
  const [facultyTab, setFacultyTab] = useState<'all' | 'assigned' | 'unassigned'>('all')
  const [studentTab, setStudentTab] = useState<'all' | 'assigned' | 'unassigned'>('all')

  // Bulk state
  const [selectedFaculties, setSelectedFaculties] = useState<Set<string>>(new Set())
  const [selectedStudents, setSelectedStudents] = useState<Set<string>>(new Set())
  const [bulkSection, setBulkSection] = useState('')
  const [bulkBatch, setBulkBatch] = useState('')
  const [bulkSubject, setBulkSubject] = useState('')
  const [isBulkLoading, setIsBulkLoading] = useState(false)

  // Filtering logic
  const filteredFaculties = useMemo(() => {
    return faculties.filter(f => {
      const q = facultySearch.toLowerCase()
      const matchesSearch = f.name.toLowerCase().includes(q) || 
        (f.facultyId && f.facultyId.toLowerCase().includes(q)) ||
        (f.sectionsTaught && f.sectionsTaught.join(' ').toLowerCase().includes(q)) ||
        (f.batchesTaught && f.batchesTaught.join(' ').toLowerCase().includes(q)) ||
        (f.subjectsTaught && f.subjectsTaught.join(' ').toLowerCase().includes(q))
      
      const isAssigned = (f.sectionsTaught?.length > 0 || f.batchesTaught?.length > 0 || f.subjectsTaught?.length > 0)
      if (facultyTab === 'assigned' && !isAssigned) return false
      if (facultyTab === 'unassigned' && isAssigned) return false
      return matchesSearch
    })
  }, [faculties, facultySearch, facultyTab])

  const filteredStudents = useMemo(() => {
    return students.filter(s => {
      const q = studentSearch.toLowerCase()
      const matchesSearch = s.name.toLowerCase().includes(q) || 
        (s.studentId && s.studentId.toLowerCase().includes(q)) ||
        (s.section && s.section.toLowerCase().includes(q)) ||
        (s.batch && s.batch.toLowerCase().includes(q))
      
      const isAssigned = (s.section || s.batch)
      if (studentTab === 'assigned' && !isAssigned) return false
      if (studentTab === 'unassigned' && isAssigned) return false
      return matchesSearch
    })
  }, [students, studentSearch, studentTab])

  const toggleFaculty = (id: string) => {
    const newSet = new Set(selectedFaculties)
    if (newSet.has(id)) newSet.delete(id)
    else newSet.add(id)
    setSelectedFaculties(newSet)
  }

  const toggleStudent = (id: string) => {
    const newSet = new Set(selectedStudents)
    if (newSet.has(id)) newSet.delete(id)
    else newSet.add(id)
    setSelectedStudents(newSet)
  }

  const handleFacultySave = async (id: string, secStr: string, batStr: string, subStr: string) => {
    setLoadingId(id)
    const sections = secStr.split(',').map(s => s.trim()).filter(Boolean)
    const batches = batStr.split(',').map(s => s.trim()).filter(Boolean)
    const subjects = subStr.split(',').map(s => s.trim()).filter(Boolean)
    const res = await allocateFaculty(id, sections, batches, subjects)
    if (res?.error) alert(res.error)
    else setFaculties(prev => prev.map(f => f._id === id ? { ...f, sectionsTaught: sections, batchesTaught: batches, subjectsTaught: subjects } : f))
    setLoadingId(null)
  }

  const handleStudentSave = async (id: string, section: string, batch: string) => {
    setLoadingId(id)
    const res = await allocateStudent(id, section, batch)
    if (res?.error) alert(res.error)
    else setStudents(prev => prev.map(s => s._id === id ? { ...s, section, batch } : s))
    setLoadingId(null)
  }

  const handleFacultyClear = async (id: string) => {
    setLoadingId(id)
    const res = await allocateFaculty(id, [], [], [])
    if (res?.error) alert(res.error)
    else setFaculties(prev => prev.map(f => f._id === id ? { ...f, sectionsTaught: [], batchesTaught: [], subjectsTaught: [] } : f))
    setLoadingId(null)
  }

  const handleStudentClear = async (id: string) => {
    setLoadingId(id)
    const res = await allocateStudent(id, '', '')
    if (res?.error) alert(res.error)
    else setStudents(prev => prev.map(s => s._id === id ? { ...s, section: '', batch: '' } : s))
    setLoadingId(null)
  }

  const handleBulkAllocate = async (type: 'faculty' | 'student', clear: boolean = false) => {
    setIsBulkLoading(true)
    if (type === 'faculty') {
      const sections = clear ? [] : bulkSection.split(',').map(s => s.trim()).filter(Boolean)
      const batches = clear ? [] : bulkBatch.split(',').map(s => s.trim()).filter(Boolean)
      const subjects = clear ? [] : bulkSubject.split(',').map(s => s.trim()).filter(Boolean)
      
      const promises = Array.from(selectedFaculties).map(id => allocateFaculty(id, sections, batches, subjects))
      const results = await Promise.all(promises)
      if (results.some(r => r?.error)) alert('Some updates failed: ' + results.find(r => r?.error)?.error)
      
      setFaculties(prev => prev.map(f => selectedFaculties.has(f._id) ? { ...f, sectionsTaught: sections, batchesTaught: batches, subjectsTaught: subjects } : f))
      setSelectedFaculties(new Set())
    } else {
      const sec = clear ? '' : bulkSection
      const bat = clear ? '' : bulkBatch
      const promises = Array.from(selectedStudents).map(id => allocateStudent(id, sec, bat))
      const results = await Promise.all(promises)
      if (results.some(r => r?.error)) alert('Some updates failed: ' + results.find(r => r?.error)?.error)
      
      setStudents(prev => prev.map(s => selectedStudents.has(s._id) ? { ...s, section: sec, batch: bat } : s))
      setSelectedStudents(new Set())
    }
    setBulkSection('')
    setBulkBatch('')
    setBulkSubject('')
    setIsBulkLoading(false)
  }

  return (
    <div className="space-y-8 pb-12">

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* FACULTY SECTION */}
        <Card className="border-indigo-100 dark:border-indigo-900/50 shadow-md">
          <CardHeader className="bg-indigo-50/50 dark:bg-indigo-950/20 border-b border-indigo-100 dark:border-indigo-900/50">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400">
                  <Users2 className="w-5 h-5" />
                  Educators
                </CardTitle>
                <CardDescription className="mt-1">Manage sections & batches taught</CardDescription>
              </div>
              <Badge variant="outline" className="bg-indigo-100 text-indigo-700 border-indigo-200">
                {faculties.length} Total
              </Badge>
            </div>
            
            <div className="flex flex-col gap-3 mt-4">
              <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-md w-full">
                <button onClick={() => setFacultyTab('all')} className={`flex-1 text-xs font-medium py-1.5 rounded-sm transition-colors ${facultyTab === 'all' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-700 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700'}`}>All</button>
                <button onClick={() => setFacultyTab('assigned')} className={`flex-1 text-xs font-medium py-1.5 rounded-sm transition-colors ${facultyTab === 'assigned' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-700 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700'}`}>Assigned</button>
                <button onClick={() => setFacultyTab('unassigned')} className={`flex-1 text-xs font-medium py-1.5 rounded-sm transition-colors ${facultyTab === 'unassigned' ? 'bg-white dark:bg-slate-800 shadow-sm text-indigo-700 dark:text-indigo-400' : 'text-slate-500 hover:text-slate-700'}`}>Unassigned</button>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <Input 
                  placeholder="Search faculty by name..." 
                  value={facultySearch}
                  onChange={(e) => setFacultySearch(e.target.value)}
                  className="pl-9 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            <AnimatePresence>
              {selectedFaculties.size > 0 && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-indigo-600 p-4 border-b border-indigo-700 text-white flex flex-col gap-3"
                >
                  <span className="text-sm font-medium">{selectedFaculties.size} selected</span>
                  <div className="grid grid-cols-3 gap-2 w-full">
                    <Input 
                      placeholder="Subjects" 
                      value={bulkSubject} onChange={e=>setBulkSubject(e.target.value)}
                      className="h-8 bg-indigo-700 border-indigo-500 text-white placeholder:text-indigo-300 focus-visible:ring-white"
                    />
                    <Input 
                      placeholder="Sections" 
                      value={bulkSection} onChange={e=>setBulkSection(e.target.value)}
                      className="h-8 bg-indigo-700 border-indigo-500 text-white placeholder:text-indigo-300 focus-visible:ring-white"
                    />
                    <Input 
                      placeholder="Batches" 
                      value={bulkBatch} onChange={e=>setBulkBatch(e.target.value)}
                      className="h-8 bg-indigo-700 border-indigo-500 text-white placeholder:text-indigo-300 focus-visible:ring-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => handleBulkAllocate('faculty', true)} disabled={isBulkLoading} className="bg-red-500/20 text-red-100 hover:bg-red-500/40 w-1/3 mt-2 border border-red-500/30">
                      Clear Allocations
                    </Button>
                    <Button size="sm" onClick={() => handleBulkAllocate('faculty')} disabled={isBulkLoading} className="bg-white text-indigo-600 hover:bg-slate-100 w-2/3 mt-2">
                      {isBulkLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply Allocations'}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50 sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-3 w-10">
                      <input 
                        type="checkbox" 
                        className="rounded border-slate-300"
                        checked={selectedFaculties.size === filteredFaculties.length && filteredFaculties.length > 0}
                        onChange={(e) => setSelectedFaculties(e.target.checked ? new Set(filteredFaculties.map(f => f._id)) : new Set())}
                      />
                    </th>
                    <th className="px-2 py-3 font-semibold text-slate-500">Educator</th>
                    <th className="px-4 py-3 font-semibold text-slate-500">Assignment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredFaculties.map(faculty => (
                    <FacultyRow 
                      key={faculty._id} 
                      faculty={faculty} 
                      onSave={handleFacultySave} 
                      onClear={handleFacultyClear}
                      isLoading={loadingId === faculty._id} 
                      isSelected={selectedFaculties.has(faculty._id)}
                      onToggle={() => toggleFaculty(faculty._id)}
                    />
                  ))}
                  {filteredFaculties.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-slate-500">No educators found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* STUDENT SECTION */}
        <Card className="border-emerald-100 dark:border-emerald-900/50 shadow-md">
          <CardHeader className="bg-emerald-50/50 dark:bg-emerald-950/20 border-b border-emerald-100 dark:border-emerald-900/50">
            <div className="flex justify-between items-center">
              <div>
                <CardTitle className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                  <GraduationCap className="w-5 h-5" />
                  Students
                </CardTitle>
                <CardDescription className="mt-1">Manage section & batch enrollment</CardDescription>
              </div>
              <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-200">
                {students.length} Total
              </Badge>
            </div>
            
            <div className="flex flex-col gap-3 mt-4">
              <div className="flex bg-slate-100 dark:bg-slate-900 p-1 rounded-md w-full">
                <button onClick={() => setStudentTab('all')} className={`flex-1 text-xs font-medium py-1.5 rounded-sm transition-colors ${studentTab === 'all' ? 'bg-white dark:bg-slate-800 shadow-sm text-emerald-700 dark:text-emerald-400' : 'text-slate-500 hover:text-slate-700'}`}>All</button>
                <button onClick={() => setStudentTab('assigned')} className={`flex-1 text-xs font-medium py-1.5 rounded-sm transition-colors ${studentTab === 'assigned' ? 'bg-white dark:bg-slate-800 shadow-sm text-emerald-700 dark:text-emerald-400' : 'text-slate-500 hover:text-slate-700'}`}>Assigned</button>
                <button onClick={() => setStudentTab('unassigned')} className={`flex-1 text-xs font-medium py-1.5 rounded-sm transition-colors ${studentTab === 'unassigned' ? 'bg-white dark:bg-slate-800 shadow-sm text-emerald-700 dark:text-emerald-400' : 'text-slate-500 hover:text-slate-700'}`}>Unassigned</button>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                <Input 
                  placeholder="Search student by name..." 
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="pl-9 bg-white dark:bg-slate-900"
                />
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            <AnimatePresence>
              {selectedStudents.size > 0 && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="bg-emerald-600 p-4 border-b border-emerald-700 text-white flex flex-col sm:flex-row gap-3 items-center justify-between"
                >
                  <span className="text-sm font-medium">{selectedStudents.size} selected</span>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <Input 
                      placeholder="Section" 
                      value={bulkSection} onChange={e=>setBulkSection(e.target.value)}
                      className="h-8 bg-emerald-700 border-emerald-500 text-white placeholder:text-emerald-300 focus-visible:ring-white"
                    />
                    <Input 
                      placeholder="Batch" 
                      value={bulkBatch} onChange={e=>setBulkBatch(e.target.value)}
                      className="h-8 bg-emerald-700 border-emerald-500 text-white placeholder:text-emerald-300 focus-visible:ring-white"
                    />
                    <Button size="sm" onClick={() => handleBulkAllocate('student', true)} disabled={isBulkLoading} className="bg-red-500/20 text-red-100 hover:bg-red-500/40 border border-red-500/30 h-8 shrink-0">
                      Clear
                    </Button>
                    <Button size="sm" onClick={() => handleBulkAllocate('student')} disabled={isBulkLoading} className="bg-white text-emerald-600 hover:bg-slate-100 h-8 shrink-0">
                      {isBulkLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="max-h-[500px] overflow-y-auto custom-scrollbar">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 dark:bg-slate-900/50 sticky top-0 z-10">
                  <tr>
                    <th className="px-4 py-3 w-10">
                      <input 
                        type="checkbox" 
                        className="rounded border-slate-300"
                        checked={selectedStudents.size === filteredStudents.length && filteredStudents.length > 0}
                        onChange={(e) => setSelectedStudents(e.target.checked ? new Set(filteredStudents.map(s => s._id)) : new Set())}
                      />
                    </th>
                    <th className="px-2 py-3 font-semibold text-slate-500">Student</th>
                    <th className="px-4 py-3 font-semibold text-slate-500">Assignment</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredStudents.map(student => (
                    <StudentRow 
                      key={student._id} 
                      student={student} 
                      onSave={handleStudentSave} 
                      onClear={handleStudentClear}
                      isLoading={loadingId === student._id}
                      isSelected={selectedStudents.has(student._id)}
                      onToggle={() => toggleStudent(student._id)}
                    />
                  ))}
                  {filteredStudents.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-4 py-8 text-center text-slate-500">No students found.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}

function FacultyRow({ faculty, onSave, onClear, isLoading, isSelected, onToggle }: { faculty: any, onSave: any, onClear: any, isLoading: boolean, isSelected: boolean, onToggle: () => void }) {
  const [sec, setSec] = useState((faculty.sectionsTaught || []).join(', '))
  const [bat, setBat] = useState((faculty.batchesTaught || []).join(', '))
  const [sub, setSub] = useState((faculty.subjectsTaught || []).join(', '))
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    setSec((faculty.sectionsTaught || []).join(', '))
    setBat((faculty.batchesTaught || []).join(', '))
    setSub((faculty.subjectsTaught || []).join(', '))
  }, [faculty])

  const handleSave = () => {
    onSave(faculty._id, sec, bat, sub)
    setIsEditing(false)
  }

  const handleClear = () => {
    onClear(faculty._id)
    setSec('')
    setBat('')
    setSub('')
    setIsEditing(false)
  }

  return (
    <tr className={`hover:bg-slate-50/80 dark:hover:bg-slate-900/80 transition-colors ${isSelected ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''}`}>
      <td className="px-4 py-3">
        <input type="checkbox" className="rounded border-slate-300" checked={isSelected} onChange={onToggle} />
      </td>
      <td className="px-2 py-3">
        <div className="font-semibold text-slate-900 dark:text-slate-100">{faculty.name}</div>
        <div className="text-xs text-slate-500 font-mono mt-0.5">{faculty.facultyId || 'NO-ID'}</div>
      </td>
      <td className="px-4 py-3">
        {isEditing ? (
          <div className="flex flex-col gap-2">
            <Input value={sub} onChange={e => setSub(e.target.value)} placeholder="Subjects" className="h-8 text-xs" />
            <Input value={sec} onChange={e => setSec(e.target.value)} placeholder="Sections" className="h-8 text-xs" />
            <Input value={bat} onChange={e => setBat(e.target.value)} placeholder="Batches" className="h-8 text-xs" />
            <div className="flex justify-between mt-1">
              <Button size="sm" variant="ghost" className="h-6 px-2 text-xs text-red-500 hover:text-red-600 hover:bg-red-50" onClick={handleClear} disabled={isLoading}>Clear</Button>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" className="h-6 px-2 text-xs" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button size="sm" onClick={handleSave} disabled={isLoading} className="h-6 px-3 text-xs bg-indigo-600 hover:bg-indigo-700 text-white">
                  {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div 
            className="p-2 rounded-md border border-dashed border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors group"
            onClick={() => setIsEditing(true)}
          >
            <div className="flex flex-wrap gap-1 mb-1">
              {faculty.subjectsTaught?.length > 0 ? (
                faculty.subjectsTaught.map((s: string, i: number) => <Badge key={`sub-${i}`} variant="default" className="text-[10px] px-1 py-0 h-4 bg-indigo-500 text-white hover:bg-indigo-600">{s}</Badge>)
              ) : <span className="text-xs text-slate-400 italic">No subjects</span>}
            </div>
            <div className="flex flex-wrap gap-1 mb-1">
              {faculty.sectionsTaught?.length > 0 ? (
                faculty.sectionsTaught.map((s: string, i: number) => <Badge key={`sec-${i}`} variant="secondary" className="text-[10px] px-1 py-0 h-4 bg-indigo-100 text-indigo-700 hover:bg-indigo-200">Sec {s}</Badge>)
              ) : <span className="text-xs text-slate-400 italic">No sections</span>}
            </div>
            <div className="flex flex-wrap gap-1">
              {faculty.batchesTaught?.length > 0 ? (
                faculty.batchesTaught.map((b: string, i: number) => <Badge key={`bat-${i}`} variant="outline" className="text-[10px] px-1 py-0 h-4">Batch {b}</Badge>)
              ) : <span className="text-xs text-slate-400 italic">No batches</span>}
            </div>
          </div>
        )}
      </td>
    </tr>
  )
}

function StudentRow({ student, onSave, onClear, isLoading, isSelected, onToggle }: { student: any, onSave: any, onClear: any, isLoading: boolean, isSelected: boolean, onToggle: () => void }) {
  const [sec, setSec] = useState(student.section || '')
  const [bat, setBat] = useState(student.batch || '')
  const [isEditing, setIsEditing] = useState(false)

  useEffect(() => {
    setSec(student.section || '')
    setBat(student.batch || '')
  }, [student])

  const handleSave = () => {
    onSave(student._id, sec, bat)
    setIsEditing(false)
  }

  const handleClear = () => {
    onClear(student._id)
    setSec('')
    setBat('')
    setIsEditing(false)
  }

  return (
    <tr className={`hover:bg-slate-50/80 dark:hover:bg-slate-900/80 transition-colors ${isSelected ? 'bg-emerald-50/50 dark:bg-emerald-900/20' : ''}`}>
      <td className="px-4 py-3">
        <input type="checkbox" className="rounded border-slate-300" checked={isSelected} onChange={onToggle} />
      </td>
      <td className="px-2 py-3">
        <div className="font-semibold text-slate-900 dark:text-slate-100">{student.name}</div>
        <div className="text-xs text-slate-500 font-mono mt-0.5">{student.studentId || 'NO-ID'}</div>
      </td>
      <td className="px-4 py-3">
        {isEditing ? (
          <div className="flex flex-col gap-2">
            <Input value={sec} onChange={e => setSec(e.target.value)} placeholder="Section" className="h-8 text-xs" />
            <Input value={bat} onChange={e => setBat(e.target.value)} placeholder="Batch" className="h-8 text-xs" />
            <div className="flex justify-between mt-1">
              <Button size="sm" variant="ghost" className="h-6 px-2 text-xs text-red-500 hover:text-red-600 hover:bg-red-50" onClick={handleClear} disabled={isLoading}>Clear</Button>
              <div className="flex gap-2">
                <Button size="sm" variant="ghost" className="h-6 px-2 text-xs" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button size="sm" onClick={handleSave} disabled={isLoading} className="h-6 px-3 text-xs bg-emerald-600 hover:bg-emerald-700 text-white">
                  {isLoading ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Save'}
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div 
            className="p-2 rounded-md border border-dashed border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-colors"
            onClick={() => setIsEditing(true)}
          >
            <div className="flex items-center gap-2">
              <Badge variant={student.section ? 'secondary' : 'outline'} className={`text-[10px] ${student.section ? 'bg-emerald-100 text-emerald-700' : 'text-slate-400'}`}>
                {student.section ? `Sec: ${student.section}` : 'No Section'}
              </Badge>
              <Badge variant="outline" className={`text-[10px] ${!student.batch && 'text-slate-400'}`}>
                {student.batch ? `Batch: ${student.batch}` : 'No Batch'}
              </Badge>
            </div>
          </div>
        )}
      </td>
    </tr>
  )
}
