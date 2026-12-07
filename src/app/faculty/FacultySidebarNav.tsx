'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, FileText, Edit3, Book, Layers, StickyNote, Users, CheckSquare, Award, Lock, User, Calendar, BookMarked, Upload, FileStack, Radio, Video, ClipboardEdit, NotebookPen, ListChecks, Database, Star, CalendarCheck, BarChart2, Megaphone, MessagesSquare, UserCheck, ClipboardList, CalendarDays, Bot, MessageSquare, LifeBuoy, ShieldCheck, MonitorPlay } from 'lucide-react'

export function FacultySidebarNav() {
  const pathname = usePathname()

  const links = [
    // OLD ITEMS
    { href: '/faculty', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/faculty/exams', label: 'Exams & Assessments', icon: FileText },
    { href: '/faculty/online-lecture-creation', label: 'Online Lecture Creation', icon: MonitorPlay },
    { href: '/faculty/mock-tests', label: 'Mock Tests', icon: Edit3 },
    { href: '/faculty/syllabus', label: 'Syllabus Manager', icon: Book },
    { href: '/faculty/flashcards', label: 'Flashcards', icon: Layers },
    { href: '/faculty/notes', label: 'Quick Notes / Materials', icon: StickyNote },
    { href: '/faculty/students', label: 'My Students', icon: Users },
    { href: '/faculty/study-groups', label: 'Study Groups', icon: Users },
    { href: '/faculty/grading', label: 'Submissions & Grading', icon: CheckSquare },
    { href: '/faculty/achievements', label: 'Issue Achievements', icon: Award },

    // NEW ITEMS
    { href: '/faculty/authentication', label: 'Authentication', icon: Lock },
    { href: '/faculty/profile', label: 'Profile', icon: User },
    { href: '/faculty/classes', label: 'My Classes', icon: Calendar },
    { href: '/faculty/course-management', label: 'Course Management', icon: BookMarked },
    { href: '/faculty/upload', label: 'Upload Material', icon: Upload },
    { href: '/faculty/content-management', label: 'Content Management', icon: FileStack },
    { href: '/faculty/live-session-management', label: 'Live Session Management', icon: Radio },
    { href: '/faculty/recorded-lectures', label: 'Recorded Lectures', icon: Video },
    { href: '/faculty/exams', label: 'Create Test', icon: ClipboardEdit },
    { href: '/faculty/assignment-management', label: 'Assignment Management', icon: NotebookPen },
    { href: '/faculty/assessment-management', label: 'Assessment Management', icon: ListChecks },
    { href: '/faculty/question-bank', label: 'Question Bank', icon: Database },
    { href: '/faculty/student-feedback', label: 'Student Feedback', icon: Star },
    { href: '/faculty/attendance-management', label: 'Attendance Management', icon: CalendarCheck },
    { href: '/faculty/performance', label: 'Performance', icon: BarChart2 },
    { href: '/faculty/announcements', label: 'Announcements', icon: Megaphone },
    { href: '/faculty/discussion-moderation', label: 'Discussion Moderation', icon: MessagesSquare },
    { href: '/faculty/enrollment-management', label: 'Enrollment Management', icon: UserCheck },
    { href: '/faculty/certificate-approval', label: 'Certificate Approval', icon: Award },
    { href: '/faculty/survey-feedback', label: 'Survey & Feedback', icon: ClipboardList },
    { href: '/faculty/events-webinars', label: 'Events & Webinars', icon: CalendarDays },
    { href: '/faculty/ai-generator', label: 'AI Generator', icon: Bot },
    { href: '/faculty/reports', label: 'Reports', icon: FileText },
    { href: '/faculty/faculty-collaboration', label: 'Faculty Collaboration', icon: Users },
    { href: '/faculty/doubts', label: 'Doubts Queue', icon: MessageSquare },
    { href: '/faculty/support-queries', label: 'Support & Queries', icon: LifeBuoy },
    { href: '/faculty/settings-security', label: 'Settings & Security', icon: ShieldCheck },
  ]

  return (
    <nav className="flex-1 px-3 space-y-1 mt-4 overflow-y-auto no-scrollbar pb-4">
      {links.map((link, idx) => {
        const isActive = pathname === link.href
        const Icon = link.icon

        return (
          <Link 
            key={idx}
            href={link.href} 
            className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 ${
              isActive 
                ? 'bg-emerald-800/80 text-white font-medium shadow-sm border border-emerald-700/50' 
                : 'text-emerald-100 hover:bg-emerald-800/40 hover:text-white border border-transparent'
            }`}
          >
            <Icon className={`w-5 h-5 transition-all duration-300 shrink-0 group-hover:scale-125 drop-shadow-sm group-hover:drop-shadow-md ${isActive ? 'text-emerald-400' : 'text-emerald-200/70 group-hover:text-white'}`} />
            <span className="text-sm">{link.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
