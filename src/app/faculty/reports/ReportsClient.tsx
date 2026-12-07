'use client'

import { useState, useRef } from 'react'
import { FileText, Download, Users, User as UserIcon, BarChart3, CalendarCheck, FileSpreadsheet, CheckCircle, Search, Filter } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'
import * as XLSX from 'xlsx'

const COLORS = ['#10b981', '#6366f1', '#f59e0b', '#ec4899', '#8b5cf6']

export default function ReportsClient({ initialData }: { initialData: any }) {
  const { studentData, sectionsData } = initialData
  const [reportLevel, setReportLevel] = useState<'section' | 'student'>('section')
  const [reportType, setReportType] = useState<'complete' | 'performance' | 'attendance'>('complete')
  const [selectedSection, setSelectedSection] = useState<string>(sectionsData.length > 0 ? sectionsData[0].section : '')
  const [selectedStudent, setSelectedStudent] = useState<string>('')
  const [searchTerm, setSearchTerm] = useState('')
  const [isExporting, setIsExporting] = useState(false)

  const printRef = useRef<HTMLDivElement>(null)

  // Filter students based on selection
  const filteredStudents = studentData.filter((s: any) => 
    s.section === selectedSection && 
    (s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.email.toLowerCase().includes(searchTerm.toLowerCase()))
  )

  const activeStudentInfo = studentData.find((s: any) => s.id === selectedStudent)

  const handleExportPDF = async () => {
    if (!printRef.current) return
    setIsExporting(true)
    try {
      const canvas = await html2canvas(printRef.current, { scale: 2 })
      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF('p', 'mm', 'a4')
      const pdfWidth = pdf.internal.pageSize.getWidth()
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      pdf.save(`ExamTrack_Report_${new Date().toISOString().split('T')[0]}.pdf`)
    } catch (err) {
      console.error('Failed to export PDF', err)
    }
    setIsExporting(false)
  }

  const handleExportExcel = () => {
    let ws
    if (reportLevel === 'section') {
      const dataToExport = filteredStudents.map((s: any) => ({
        'Student Name': s.name,
        'Email': s.email,
        'Section': s.section,
        'Performance (%)': s.performance,
        'Attendance (%)': s.attendance,
        'Exams Taken': s.examsTaken
      }))
      ws = XLSX.utils.json_to_sheet(dataToExport)
    } else {
      if (!activeStudentInfo) return
      ws = XLSX.utils.json_to_sheet([
        { Metric: 'Student Name', Value: activeStudentInfo.name },
        { Metric: 'Email', Value: activeStudentInfo.email },
        { Metric: 'Section', Value: activeStudentInfo.section },
        { Metric: 'Performance (%)', Value: activeStudentInfo.performance },
        { Metric: 'Attendance (%)', Value: activeStudentInfo.attendance },
        { Metric: 'Exams Taken', Value: activeStudentInfo.examsTaken },
      ])
    }
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'Report')
    XLSX.writeFile(wb, `ExamTrack_Report_${new Date().toISOString().split('T')[0]}.xlsx`)
  }

  const handleExportCSV = () => {
    let csvStr = ''
    if (reportLevel === 'section') {
      csvStr = 'Student Name,Email,Section,Performance %,Attendance %,Exams Taken\n'
      filteredStudents.forEach((s: any) => {
        csvStr += `"${s.name}","${s.email}","${s.section}",${s.performance},${s.attendance},${s.examsTaken}\n`
      })
    } else {
      if (!activeStudentInfo) return
      csvStr = 'Metric,Value\n'
      csvStr += `Student Name,"${activeStudentInfo.name}"\n`
      csvStr += `Email,"${activeStudentInfo.email}"\n`
      csvStr += `Section,"${activeStudentInfo.section}"\n`
      csvStr += `Performance %,${activeStudentInfo.performance}\n`
      csvStr += `Attendance %,${activeStudentInfo.attendance}\n`
      csvStr += `Exams Taken,${activeStudentInfo.examsTaken}\n`
    }

    const blob = new Blob([csvStr], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.setAttribute('hidden', '')
    a.setAttribute('href', url)
    a.setAttribute('download', `ExamTrack_Report_${new Date().toISOString().split('T')[0]}.csv`)
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  }

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-6">
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Report Scope</label>
            <div className="flex rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
              <button 
                onClick={() => setReportLevel('section')}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${reportLevel === 'section' ? 'bg-indigo-600 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
              >
                Section Level
              </button>
              <button 
                onClick={() => setReportLevel('student')}
                className={`flex-1 py-2 text-sm font-medium transition-colors ${reportLevel === 'student' ? 'bg-indigo-600 text-white' : 'bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'}`}
              >
                Student Level
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Report Type</label>
            <select 
              value={reportType}
              onChange={(e: any) => setReportType(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="complete">Complete Comprehensive Report</option>
              <option value="performance">Performance & Exams Only</option>
              <option value="attendance">Attendance Tracking Only</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Target Section</label>
            <select 
              value={selectedSection}
              onChange={(e) => {
                setSelectedSection(e.target.value)
                setSelectedStudent('')
              }}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 transition-colors"
            >
              {sectionsData.map((s: any) => (
                <option key={s.section} value={s.section}>Section {s.section}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Search Filter</label>
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input 
                type="text" 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Find student..."
                disabled={reportLevel !== 'section'}
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg outline-none focus:border-indigo-500 disabled:opacity-50" 
              />
            </div>
          </div>
        </div>

        {reportLevel === 'student' && (
          <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Select Student</label>
            <select 
              value={selectedStudent}
              onChange={(e) => setSelectedStudent(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg p-2 text-sm text-slate-900 dark:text-white outline-none focus:border-indigo-500 transition-colors"
            >
              <option value="">-- Choose a student in Section {selectedSection} --</option>
              {filteredStudents.map((s: any) => (
                <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
              ))}
            </select>
          </div>
        )}
        
        <div className="flex justify-end gap-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          <button onClick={handleExportCSV} className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 rounded-lg text-sm font-semibold transition-colors">
            <FileSpreadsheet className="w-4 h-4" /> Export CSV
          </button>
          <button onClick={handleExportExcel} className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg text-sm font-semibold transition-colors">
            <FileSpreadsheet className="w-4 h-4" /> Export Excel
          </button>
          <button onClick={handleExportPDF} disabled={isExporting} className="flex items-center gap-2 px-4 py-2 bg-rose-50 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50">
            <FileText className="w-4 h-4" /> {isExporting ? 'Generating PDF...' : 'Export PDF'}
          </button>
        </div>
      </div>

      {/* Report Canvas */}
      <div 
        ref={printRef} 
        className="bg-white dark:bg-slate-900 p-4 sm:p-8 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm print:shadow-none print:border-none print:w-[800px] mx-auto min-h-[500px]"
        style={{ backgroundColor: 'var(--tw-bg-opacity)' }}
      >
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-8 border-b border-slate-200 dark:border-slate-800 pb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
              ExamTrack <span className="text-indigo-600">Analytics</span>
            </h1>
            <p className="text-slate-500 mt-1">
              {reportLevel === 'section' ? `Section ${selectedSection} Analytics Report` : `Student Performance Report`}
            </p>
          </div>
          <div className="sm:text-right">
            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Date: {new Date().toLocaleDateString()}</p>
            <p className="text-sm text-slate-500">Generated automatically via Faculty Portal</p>
          </div>
        </div>

        {reportLevel === 'student' && !activeStudentInfo ? (
          <div className="text-center p-12 text-slate-500 flex flex-col items-center">
            <UserIcon className="w-12 h-12 mb-3 text-slate-300" />
            <p>Select a student from the dropdown above to generate their report.</p>
          </div>
        ) : (
          <div className="space-y-12">
            
            {/* KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {(reportType === 'complete' || reportType === 'performance') && (
                <div className="bg-gradient-to-br from-indigo-50 to-blue-50 dark:from-indigo-900/20 dark:to-blue-900/20 p-6 rounded-2xl border border-indigo-100 dark:border-indigo-800/50">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-indigo-600 text-white p-2 rounded-lg"><BarChart3 className="w-5 h-5" /></div>
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300">Performance</h3>
                  </div>
                  <p className="text-4xl font-bold text-indigo-700 dark:text-indigo-400">
                    {reportLevel === 'section' 
                      ? `${sectionsData.find((s:any) => s.section === selectedSection)?.averagePerformance || 0}%` 
                      : `${activeStudentInfo?.performance || 0}%`}
                  </p>
                </div>
              )}

              {(reportType === 'complete' || reportType === 'attendance') && (
                <div className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-900/20 dark:to-teal-900/20 p-6 rounded-2xl border border-emerald-100 dark:border-emerald-800/50">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-emerald-600 text-white p-2 rounded-lg"><CalendarCheck className="w-5 h-5" /></div>
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300">Attendance</h3>
                  </div>
                  <p className="text-4xl font-bold text-emerald-700 dark:text-emerald-400">
                    {reportLevel === 'section' 
                      ? `${sectionsData.find((s:any) => s.section === selectedSection)?.averageAttendance || 0}%` 
                      : `${activeStudentInfo?.attendance || 0}%`}
                  </p>
                </div>
              )}

              {reportLevel === 'section' && reportType === 'complete' && (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 p-6 rounded-2xl border border-amber-100 dark:border-amber-800/50">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="bg-amber-600 text-white p-2 rounded-lg"><Users className="w-5 h-5" /></div>
                    <h3 className="font-semibold text-slate-700 dark:text-slate-300">Students</h3>
                  </div>
                  <p className="text-4xl font-bold text-amber-700 dark:text-amber-400">
                    {filteredStudents.length}
                  </p>
                </div>
              )}
            </div>

            {/* Charts Section */}
            {reportLevel === 'section' && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {(reportType === 'complete' || reportType === 'performance') && (
                  <div className="h-80 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                    <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-6 text-center">Student Performance Breakdown</h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={filteredStudents.slice(0, 10)}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} angle={-45} textAnchor="end" height={60} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="performance" fill="#6366f1" radius={[4, 4, 0, 0]} name="Score %" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
                
                {(reportType === 'complete' || reportType === 'attendance') && (
                  <div className="h-80 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                    <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-6 text-center">Student Attendance Tracking</h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={filteredStudents.slice(0, 10)}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="name" tick={{fontSize: 10}} interval={0} angle={-45} textAnchor="end" height={60} />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Line type="monotone" dataKey="attendance" stroke="#10b981" strokeWidth={3} dot={{r: 4}} name="Attendance %" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            )}

            {reportLevel === 'student' && activeStudentInfo && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="h-64 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center">
                  <div className="w-full h-full">
                    <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-2 text-center">Performance vs Class Average</h3>
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={[
                        { name: activeStudentInfo.name, score: activeStudentInfo.performance },
                        { name: 'Class Avg', score: sectionsData.find((s:any) => s.section === selectedSection)?.averagePerformance || 0 }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                        <XAxis dataKey="name" />
                        <YAxis domain={[0, 100]} />
                        <Tooltip />
                        <Bar dataKey="score" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={60}>
                          {
                            [0, 1].map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={index === 0 ? '#6366f1' : '#cbd5e1'} />
                            ))
                          }
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="h-64 bg-slate-50 dark:bg-slate-800/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center">
                  <div className="text-center w-full">
                    <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-4 text-center">Attendance Health</h3>
                    <div className="relative w-40 h-40 mx-auto">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={[
                              { name: 'Present', value: activeStudentInfo.attendance },
                              { name: 'Absent', value: 100 - activeStudentInfo.attendance }
                            ]}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                            startAngle={90}
                            endAngle={-270}
                            stroke="none"
                          >
                            <Cell fill="#10b981" />
                            <Cell fill="#f1f5f9" />
                          </Pie>
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute inset-0 flex items-center justify-center flex-col">
                        <span className="text-3xl font-bold text-emerald-600">{activeStudentInfo.attendance}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Data Table */}
            {reportLevel === 'section' && (
              <div className="mt-8">
                <h3 className="font-bold text-slate-700 dark:text-slate-200 mb-4">Detailed Roster Data</h3>
                <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-slate-500 uppercase bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
                      <tr>
                        <th className="px-6 py-4">Student</th>
                        <th className="px-6 py-4 text-center">Performance</th>
                        <th className="px-6 py-4 text-center">Attendance</th>
                        <th className="px-6 py-4 text-center">Exams</th>
                        <th className="px-6 py-4 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                      {filteredStudents.map((s: any) => (
                        <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                          <td className="px-6 py-4 font-medium text-slate-900 dark:text-white">
                            <div>{s.name}</div>
                            <div className="text-xs text-slate-500">{s.email}</div>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`font-bold ${s.performance >= 75 ? 'text-emerald-600' : s.performance >= 50 ? 'text-amber-600' : 'text-red-600'}`}>
                              {s.performance}%
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className={`font-bold ${s.attendance >= 85 ? 'text-emerald-600' : s.attendance >= 70 ? 'text-amber-600' : 'text-red-600'}`}>
                              {s.attendance}%
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center text-slate-600 dark:text-slate-300">{s.examsTaken}</td>
                          <td className="px-6 py-4 text-center">
                            {s.performance >= 50 && s.attendance >= 70 ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full text-xs font-semibold">
                                <CheckCircle className="w-3 h-3" /> On Track
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-1 bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400 rounded-full text-xs font-semibold">
                                At Risk
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
            
          </div>
        )}
      </div>
    </div>
  )
}
