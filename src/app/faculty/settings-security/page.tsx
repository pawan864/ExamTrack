import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import { redirect } from 'next/navigation'
import SettingsClient from './SettingsClient'
import { Settings, ShieldCheck } from 'lucide-react'

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')
  const { tab } = await searchParams

  const user = await User.findById(session.userId).lean()
  if (!user || user.role !== 'faculty') redirect('/login')

  const disabledItems = user.disabledStudentNavItems || []
  const initialPreferences = user.facultyPreferences || {
    strictProctoring: false,
    maxTabSwitches: 3,
    showResultsImmediately: true,
    allowDirectMessaging: true
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <Settings className="w-8 h-8 text-emerald-600" />
          Settings & Security
        </h1>
        <p className="text-slate-500 mt-2 text-lg max-w-2xl">
          Configure the dashboard experience and security policies for your section.
        </p>
      </div>

      <SettingsClient 
        initialDisabledItems={disabledItems} 
        initialPreferences={initialPreferences}
        initialUser={JSON.parse(JSON.stringify(user))}
        initialTab={
          tab === 'navigation' || tab === 'security' || tab === 'classroom' ? tab : 'profile'
        }
      />
    </div>
  )
}
