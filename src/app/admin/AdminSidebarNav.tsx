'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Users, BookOpen, ShieldCheck, Database, Edit3, Book, Layers, Users2, BarChart3, MessageSquare, Bell, Ticket, LifeBuoy, Server, Activity, Lock, IdCard, UserCheck, GraduationCap, BookMarked, FolderOpen, FileStack, UserPlus, CheckSquare, CalendarClock, Radio, NotebookPen, ListChecks, ClipboardCheck, Award, MessagesSquare, MessageSquareWarning, Star, CreditCard, Receipt, CalendarDays, Library, FileText, History, MonitorCog, ServerCog, Settings } from 'lucide-react'

export function AdminSidebarNav() {
  const pathname = usePathname()

  const links = [
    // OLD ITEMS
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/users', label: 'All Users', icon: Users },
    { href: '/admin/faculty-onboarding', label: 'Faculty Onboarding', icon: BookOpen },
    { href: '/admin/roles', label: 'Roles & Permissions', icon: ShieldCheck },
    { href: '/admin/exams', label: 'All Exams', icon: Database },
    { href: '/admin/mock-tests', label: 'Mock Tests', icon: Edit3 },
    { href: '/admin/syllabus', label: 'Curriculum & Syllabus', icon: Book },
    { href: '/admin/flashcards', label: 'Flashcards Directory', icon: Layers },
    { href: '/admin/study-groups', label: 'Study Groups', icon: Users2 },
    { href: '/admin/analytics', label: 'Global Analytics', icon: BarChart3 },
    { href: '/admin/messages', label: 'Broadcast Messages', icon: MessageSquare },
    { href: '/admin/announcements', label: 'Announcements', icon: Bell },
    { href: '/admin/support', label: 'Support Tickets', icon: Ticket },
    { href: '/admin/support-help', label: 'Support & Help', icon: LifeBuoy },
    { href: '/admin/system', label: 'System Health', icon: Server },
    { href: '/admin/activity', label: 'Global Activity Log', icon: Activity },
    { href: '/admin/security', label: 'Security Audit', icon: Lock },

    // NEW ITEMS
    { href: '/admin/allocation', label: 'Section & Batch Alloc.', icon: Users2 },
    { href: '/admin/student-management', label: 'Student Management', icon: IdCard },
    { href: '/admin/enrollment-management', label: 'Enrollment Management', icon: UserCheck },
    { href: '/admin/batches', label: 'Batches', icon: GraduationCap },
    { href: '/admin/course-management', label: 'Course Management', icon: BookMarked },
    { href: '/admin/content', label: 'Content Library', icon: FolderOpen },
    { href: '/admin/content-management', label: 'Content Management', icon: FileStack },
    { href: '/admin/recruitment', label: 'Faculty Hiring', icon: UserPlus },
    { href: '/admin/attendance', label: 'Attendance', icon: CheckSquare },
    { href: '/admin/timetable', label: 'Timetable', icon: CalendarClock },
    { href: '/admin/live-class-management', label: 'Live Class Management', icon: Radio },
    { href: '/admin/assignment-management', label: 'Assignment Management', icon: NotebookPen },
    { href: '/admin/assessment-management', label: 'Assessment Management', icon: ListChecks },
    { href: '/admin/exams-results', label: 'Examination & Results', icon: ClipboardCheck },
    { href: '/admin/certificate-management', label: 'Certificate Management', icon: Award },
    { href: '/admin/communication-management', label: 'Communication Management', icon: MessagesSquare },
    { href: '/admin/grievance', label: 'Grievance (IGRS)', icon: MessageSquareWarning },
    { href: '/admin/feedback-survey', label: 'Feedback & Survey Management', icon: Star },
    { href: '/admin/fees', label: 'Fee Mgmt', icon: CreditCard },
    { href: '/admin/payment-subscription', label: 'Payment & Subscription Management', icon: Receipt },
    { href: '/admin/event-management', label: 'Event Management', icon: CalendarDays },
    { href: '/admin/library-management', label: 'Library Management', icon: Library },
    { href: '/admin/reports', label: 'Reports', icon: FileText },
    { href: '/admin/audit-log', label: 'Audit Log', icon: History },
    { href: '/admin/portal-management', label: 'Portal Management', icon: MonitorCog },
    { href: '/admin/system-administration', label: 'System Administration', icon: ServerCog },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <nav className="flex-1 py-4 px-4 space-y-1 overflow-y-auto no-scrollbar">
      {links.map((link, idx) => {
        const isActive = pathname === link.href
        const Icon = link.icon

        return (
          <Link 
            key={idx}
            href={link.href} 
            className={`group flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              isActive 
                ? 'bg-[#3b82f6] text-white shadow-sm' 
                : 'text-[#8a96a8] hover:bg-[#252f43] hover:text-white'
            }`}
          >
            <Icon className={`w-[18px] h-[18px] transition-all duration-300 shrink-0 group-hover:scale-125 drop-shadow-sm group-hover:drop-shadow-md ${isActive ? 'text-white' : 'text-[#8a96a8] group-hover:text-white'}`} />
            <span className="text-[15px] font-normal">{link.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
