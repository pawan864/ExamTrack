import { getFacultyReportData } from '@/app/actions/reports'
import { redirect } from 'next/navigation'
import ReportsClient from './ReportsClient'
import { FileText } from 'lucide-react'

export default async function FacultyReportsPage() {
  const data = await getFacultyReportData()
  
  if (data.error) {
    redirect('/login')
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <FileText className="w-8 h-8 text-indigo-600" />
          Analytics & Reports
        </h1>
        <p className="text-slate-500 mt-2 text-lg max-w-2xl">
          Generate, visualize, and export detailed performance and attendance reports for your sections and students.
        </p>
      </div>

      <ReportsClient initialData={data} />
    </div>
  )
}
