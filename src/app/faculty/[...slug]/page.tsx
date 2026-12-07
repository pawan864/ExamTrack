import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { HardHat, Compass, BellRing, Box, Wrench } from 'lucide-react'
import Link from 'next/link'

export default async function FacultyCatchAllPage({ params }: { params: Promise<{ slug: string[] }> }) {
  const session = await getSession()
  if (!session || session.role !== 'faculty') redirect('/login')

  const { slug } = await params
  
  // Format the slug nicely for display (e.g., "course-management" -> "Course Management")
  const moduleName = slug.join(' / ').split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] max-w-2xl mx-auto text-center px-4">
      <div className="w-24 h-24 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 rounded-full flex items-center justify-center mb-8 shadow-sm border border-emerald-100 dark:border-emerald-800">
        <Wrench className="w-12 h-12" />
      </div>
      
      <h1 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
        {moduleName} Module
      </h1>
      
      <p className="text-lg text-slate-500 dark:text-slate-400 mb-8 leading-relaxed">
        This module is currently being connected to the new real-time database schema. 
        It will be available shortly with live data syncing.
      </p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mb-8 text-left">
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-3">
          <HardHat className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200">Under Construction</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Our engineers are actively building this feature.</p>
          </div>
        </div>
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-start gap-3">
          <BellRing className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-200">Get Notified</h4>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">You will receive an alert when {moduleName} goes live.</p>
          </div>
        </div>
      </div>

      <Link href="/faculty">
        <button className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-lg font-medium shadow-md transition-colors flex items-center gap-2">
          <Compass className="w-5 h-5" />
          Return to Dashboard
        </button>
      </Link>
    </div>
  )
}
