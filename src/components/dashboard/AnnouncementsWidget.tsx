import { Bell, AlertCircle, Info, Star } from 'lucide-react'

export function AnnouncementsWidget({ announcements, role }: { announcements: any[], role: string }) {
  if (announcements.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 text-center">
        <Bell className="w-10 h-10 text-slate-300 mx-auto mb-3" />
        <h3 className="font-medium text-slate-800 dark:text-slate-200">No new announcements</h3>
        <p className="text-sm text-slate-500 mt-1">You're all caught up!</p>
      </div>
    )
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col h-full">
      <div className="p-4 md:p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/20">
        <div className="flex items-center gap-2">
          <Bell className="w-5 h-5 text-indigo-500" />
          <h3 className="font-bold text-slate-800 dark:text-slate-100">Announcements</h3>
        </div>
        {role !== 'student' && (
          <span className="text-xs font-medium text-slate-500 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-full">
            Recent Broadcasts
          </span>
        )}
      </div>
      
      <div className="divide-y divide-slate-100 dark:divide-slate-800/50 flex-1 overflow-y-auto max-h-[400px]">
        {announcements.map((announcement) => (
          <div key={announcement._id.toString()} className="p-4 md:p-5 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
            <div className="flex gap-3">
              <div className="shrink-0 mt-0.5">
                {announcement.priority === 'high' ? (
                  <AlertCircle className="w-5 h-5 text-red-500" />
                ) : announcement.priority === 'low' ? (
                  <Info className="w-5 h-5 text-slate-400" />
                ) : (
                  <Star className="w-5 h-5 text-amber-500" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200 truncate">{announcement.title}</h4>
                  <span className="text-xs font-medium text-slate-400 shrink-0">
                    {new Date(announcement.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                  {announcement.content}
                </p>
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-slate-100 dark:border-slate-800/50">
                  <div className="w-5 h-5 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 flex items-center justify-center text-[10px] font-bold">
                    {announcement.authorName.charAt(0).toUpperCase()}
                  </div>
                  <span className="text-xs font-medium text-slate-500">
                    {announcement.authorName} • <span className="capitalize">{announcement.authorRole}</span>
                  </span>
                  
                  {role === 'admin' && (
                    <span className="ml-auto text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500">
                      To: {announcement.targetAudience}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
