import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import Announcement from '@/models/Announcement'
import { redirect } from 'next/navigation'
import { Bell, Megaphone, Trash2 } from 'lucide-react'
import { createAnnouncement, deleteAnnouncement } from '@/app/actions/announcements'

export default async function AnnouncementsPage() {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const user = await User.findById(session.userId).lean()
  if (!user || (user.role !== 'admin' && user.role !== 'faculty')) redirect('/dashboard')
  
  const isAdmin = user.role === 'admin'

  const query = isAdmin ? {} : { createdBy: session.userId }
  const announcements = await Announcement.find(query).sort({ createdAt: -1 }).lean()

  return (
    <div className="max-w-5xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-3">
          <Megaphone className="w-8 h-8 text-indigo-600" />
          Broadcast Announcements
        </h1>
        <p className="text-slate-500 mt-2 text-lg">
          Create real-time announcements that appear instantly on users' dashboards.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden p-6">
        <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-4">Create New Broadcast</h3>
        <form action={async (formData) => {
          'use server'
          await createAnnouncement(formData)
        }} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-sm font-semibold">Title</label>
              <input type="text" name="title" required className="w-full border border-slate-200 dark:border-slate-700 rounded-md p-2 bg-transparent outline-none" placeholder="Announcement Title" />
            </div>
            
            <div className="space-y-2">
              <label className="text-sm font-semibold">Target Audience</label>
              <select name="targetAudience" className="w-full border border-slate-200 dark:border-slate-700 rounded-md p-2 bg-transparent outline-none">
                {isAdmin ? (
                  <>
                    <option value="all">All Users (Global)</option>
                    <option value="students">All Students</option>
                    <option value="faculty">All Faculty</option>
                  </>
                ) : (
                  <option value="section">My Section Students</option>
                )}
              </select>
            </div>
            
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold">Priority Level</label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2"><input type="radio" name="priority" value="low" /> Low</label>
                <label className="flex items-center gap-2"><input type="radio" name="priority" value="normal" defaultChecked /> Normal</label>
                <label className="flex items-center gap-2"><input type="radio" name="priority" value="high" /> High (Red Alert)</label>
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-semibold">Message Content</label>
              <textarea name="content" required rows={4} className="w-full border border-slate-200 dark:border-slate-700 rounded-md p-2 bg-transparent outline-none resize-none" placeholder="Type your message here..."></textarea>
            </div>
          </div>
          
          <div className="flex justify-end pt-2">
            <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2">
              <Bell className="w-4 h-4" /> Broadcast Now
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-4 md:p-5 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/20">
          <h3 className="font-bold text-slate-800 dark:text-slate-100">Past Announcements</h3>
        </div>
        
        <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
          {announcements.length === 0 ? (
            <div className="p-8 text-center text-slate-500">No announcements created yet.</div>
          ) : announcements.map((a: any) => (
            <div key={a._id.toString()} className="p-4 md:p-5 flex justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-slate-800 dark:text-slate-200">{a.title}</h4>
                  <span className="text-xs bg-slate-100 dark:bg-slate-800 px-2 rounded-full">{a.priority}</span>
                  <span className="text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 px-2 rounded-full capitalize">To: {a.targetAudience}</span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400">{a.content}</p>
                <div className="text-xs text-slate-400 mt-2">
                  {new Date(a.createdAt).toLocaleString()}
                </div>
              </div>
              <form action={async () => {
                'use server'
                await deleteAnnouncement(a._id.toString())
              }}>
                <button type="submit" className="text-red-500 hover:text-red-600 p-2 rounded-md hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
                  <Trash2 className="w-4 h-4" />
                </button>
              </form>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
