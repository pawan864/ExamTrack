import { Construction } from 'lucide-react'

export default function NotificationsPage() {
  return (
    <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
      <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center mb-2">
        <Construction className="w-8 h-8" />
      </div>
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Notifications Module</h2>
      <p className="text-slate-500 max-w-md">This feature is currently under active development. Check back soon for updates!</p>
    </div>
  )
}
