import dbConnect from '@/lib/mongodb'
import { getSession } from '@/lib/auth'
import User from '@/models/User'
import SectionMessage from '@/models/SectionMessage'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { MessageSquare, Users, User as UserIcon } from 'lucide-react'
import ChatUI from '@/components/chat/ChatUI'

export default async function FacultyDoubtsPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  const user = await User.findById(session.userId).lean()
  if (!user || user.role !== 'faculty') redirect('/login')

  const resolvedSearchParams = await searchParams

  // Find all sections that have students assigned to this faculty
  const students = await User.find({ assignedFacultyId: session.userId, role: 'student' }).lean()
  
  // Extract unique sections
  const sections = Array.from(new Set(students.map((s: any) => s.section || 'General'))).sort()

  const activeSection = resolvedSearchParams.section || (sections.length > 0 ? sections[0] : null)

  let messages = []
  let activeSectionStudents = []

  if (activeSection) {
    activeSectionStudents = students.filter((s: any) => (s.section || 'General') === activeSection)
    
    const rawMessages = await SectionMessage.find({
      facultyId: session.userId,
      section: activeSection
    }).sort({ createdAt: 1 }).lean()

    messages = rawMessages.map((m: any) => ({
      ...m,
      _id: m._id.toString(),
      senderId: m.senderId.toString(),
      facultyId: m.facultyId.toString(),
      createdAt: m.createdAt.toISOString()
    }))
  }

  return (
    <div className="h-[calc(100vh-6rem)] max-h-[800px] flex flex-col max-w-7xl mx-auto bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
      
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50">
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-indigo-500" />
          Doubts & Queue
        </h1>
        <p className="text-sm text-slate-500">Communicate directly with your allocated sections.</p>
      </div>

      {sections.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
            <Users className="w-8 h-8 text-slate-400" />
          </div>
          <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100">No Sections Allocated</h2>
          <p className="text-slate-500 max-w-sm mt-2">You currently do not have any students or sections allocated to you by the administration.</p>
        </div>
      ) : (
        <div className="flex flex-1 overflow-hidden">
          
          {/* Sidebar - Sections */}
          <div className="w-64 border-r border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900 overflow-y-auto flex flex-col">
            <div className="p-4 text-xs font-bold text-slate-400 uppercase tracking-wider">Your Sections</div>
            <div className="flex-1">
              {sections.map((section: any) => (
                <Link 
                  key={section} 
                  href={`/faculty/doubts?section=${encodeURIComponent(section)}`}
                  className={`block px-6 py-4 border-l-4 transition-colors ${
                    activeSection === section 
                      ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20' 
                      : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/50'
                  }`}
                >
                  <div className={`font-semibold ${activeSection === section ? 'text-indigo-700 dark:text-indigo-400' : 'text-slate-700 dark:text-slate-300'}`}>
                    Section {section}
                  </div>
                  <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                    <Users className="w-3 h-3" />
                    {students.filter((s: any) => (s.section || 'General') === section).length} Students
                  </div>
                </Link>
              ))}
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 flex flex-col relative bg-slate-50/30 dark:bg-slate-900/50">
            {activeSection ? (
              <ChatUI 
                messages={messages} 
                facultyId={session.userId} 
                section={activeSection} 
                userId={session.userId} 
                role="faculty" 
              />
            ) : (
              <div className="flex-1 flex items-center justify-center text-slate-500">Select a section to start chatting</div>
            )}
          </div>

          {/* Right Sidebar - Roster Preview */}
          {activeSection && (
            <div className="w-64 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-y-auto hidden lg:block">
              <div className="p-4 border-b border-slate-200 dark:border-slate-800 sticky top-0 bg-white dark:bg-slate-900">
                <h3 className="font-semibold text-slate-800 dark:text-slate-200">Section {activeSection} Roster</h3>
                <p className="text-xs text-slate-500 mt-1">{activeSectionStudents.length} Students</p>
              </div>
              <div className="p-4 space-y-3">
                {activeSectionStudents.map((s: any) => (
                  <div key={s._id.toString()} className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                      <UserIcon className="w-4 h-4 text-slate-500" />
                    </div>
                    <div className="overflow-hidden">
                      <div className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{s.name}</div>
                      <div className="text-xs text-slate-500 truncate">{s.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
        </div>
      )}
    </div>
  )
}
