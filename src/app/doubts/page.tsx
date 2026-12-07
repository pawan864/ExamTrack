import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import SectionMessage from '@/models/SectionMessage'
import { redirect } from 'next/navigation'
import ChatUI from '@/components/chat/ChatUI'
import { HelpCircle, AlertCircle, Users } from 'lucide-react'

export default async function StudentDoubtsPage() {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const user = await User.findById(session.userId).populate('assignedFacultyId', 'name').lean()
  if (!user || user.role !== 'student') redirect('/login')

  if (!user.assignedFacultyId) {
    return (
      <div className="h-[calc(100vh-8rem)] flex items-center justify-center p-6">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm max-w-md text-center">
          <div className="w-16 h-16 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="w-8 h-8 text-amber-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">No Faculty Assigned</h2>
          <p className="text-slate-500">You haven't been assigned to a faculty member or section yet. You'll be able to ask doubts once your administration completes your enrollment.</p>
        </div>
      </div>
    )
  }

  const section = user.section || 'General'
  const facultyId = user.assignedFacultyId._id.toString()
  const facultyName = user.assignedFacultyId.name

  const rawMessages = await SectionMessage.find({
    facultyId,
    section
  }).sort({ createdAt: 1 }).lean()

  const messages = rawMessages.map((m: any) => ({
    ...m,
    _id: m._id.toString(),
    senderId: m.senderId.toString(),
    facultyId: m.facultyId.toString(),
    createdAt: m.createdAt.toISOString()
  }))

  // Count active students in this section for the header
  const sectionPeers = await User.countDocuments({ assignedFacultyId: facultyId, section: user.section })

  return (
    <div className="h-[calc(100vh-6rem)] max-h-[800px] flex flex-col max-w-6xl mx-auto bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-500" />
            Section {section} Doubts
          </h1>
          <p className="text-sm text-slate-500">Faculty: {facultyName}</p>
        </div>
        <div className="flex items-center gap-2 bg-white dark:bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700">
          <Users className="w-4 h-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-600 dark:text-slate-300">{sectionPeers} Peers</span>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        <ChatUI 
          messages={messages} 
          facultyId={facultyId} 
          section={section} 
          userId={session.userId} 
          role="student" 
        />
      </div>
    </div>
  )
}
