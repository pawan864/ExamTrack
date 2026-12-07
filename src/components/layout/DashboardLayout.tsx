'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { LayoutDashboard, FileText, BookOpen, Calendar, CheckSquare, FolderOpen, Clock, Layers, Target, TrendingUp, Trophy, StickyNote, BarChart, Users, Award, Bell, Bookmark, MessageSquare, HelpCircle, Bot, Lock, User, Compass, ClipboardCheck, Radio, Video, ClipboardList, BarChart2, Activity, CalendarCheck, MessageCircle, Mail, Library, CreditCard, Briefcase, CalendarDays, LifeBuoy, ShieldCheck, Home, Settings, LogOut, ChevronLeft, ChevronRight, X } from 'lucide-react'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { clearCustomSession } from '@/app/(auth)/actions'
import { useClerk } from '@clerk/nextjs'
import { ThemeToggle } from '@/components/ThemeToggle'

export const navItems = [
  // OLD ITEMS
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'Available Assessments', href: '/assessments', icon: FileText },
  { name: 'My Exams (Track)', href: '/exams', icon: BookOpen },
  { name: 'Planner', href: '/planner', icon: Calendar },
  { name: 'Syllabus', href: '/syllabus', icon: CheckSquare },
  { name: 'Mock Tests', href: '/mock-tests', icon: FileText },
  { name: 'Study Resources', href: '/resources', icon: FolderOpen },
  { name: 'Time Tracker', href: '/time-tracker', icon: Clock },
  { name: 'Flashcards', href: '/flashcards', icon: Layers },
  { name: 'Goals', href: '/goals', icon: Target },
  { name: 'My Performance', href: '/performance', icon: TrendingUp },
  { name: 'Results', href: '/results', icon: Trophy },
  { name: 'Quick Notes', href: '/notes', icon: StickyNote },
  { name: 'Analytics', href: '/analytics', icon: BarChart },
  { name: 'Study Groups', href: '/groups', icon: Users },
  { name: 'Achievements', href: '/achievements', icon: Award },
  { name: 'Reminders', href: '/reminders', icon: Bell },
  { name: 'Bookmarks', href: '/bookmarks', icon: Bookmark },
  { name: 'Messages', href: '/messages', icon: MessageSquare },
  { name: 'Help & Support', href: '/support', icon: HelpCircle },
  { name: 'AI Learning Assistant', href: '/ai-assistant', icon: Bot },
  
  // NEW ITEMS
  { name: 'Authentication', href: '/authentication', icon: Lock },
  { name: 'Profile', href: '/profile', icon: User },
  { name: 'Course Catalog', href: '/course-catalog', icon: Compass },
  { name: 'Enrollments', href: '/enrollments', icon: ClipboardCheck },
  { name: 'Learning Content', href: '/learning-content', icon: Layers },
  { name: 'Live Classes', href: '/live', icon: Radio },
  { name: 'Recorded', href: '/recorded', icon: Video },
  { name: 'Assignments', href: '/assignments', icon: FileText },
  { name: 'My Tests', href: '/tests', icon: ClipboardList },
  { name: 'Progress Tracking', href: '/progress-tracking', icon: Activity },
  { name: 'Attendance', href: '/attendance', icon: CalendarCheck },
  { name: 'Doubts', href: '/doubts', icon: HelpCircle },
  { name: 'Discussions', href: '/discussions', icon: MessageCircle },
  { name: 'Notifications', href: '/notifications', icon: Bell },
  { name: 'Resources Library', href: '/resources-library', icon: Library },
  { name: 'Fee Portal', href: '/fees', icon: CreditCard },
  { name: 'Certificates', href: '/certificates', icon: Award },
  { name: 'Career Services', href: '/career-services', icon: Briefcase },
  { name: 'Events & Webinars', href: '/events-webinars', icon: CalendarDays },
  { name: 'Support Center', href: '/support-center', icon: LifeBuoy },
  { name: 'Settings & Security', href: '/settings', icon: ShieldCheck },
]

export function DashboardLayout({ 
  children,
  user,
  disabledNavItems = []
}: { 
  children: React.ReactNode,
  user?: { name: string, email: string, section?: string, batch?: string } | null,
  disabledNavItems?: string[]
}) {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const pathname = usePathname()
  const { signOut } = useClerk()
  
  const handleLogout = async (e: React.FormEvent) => {
    e.preventDefault()
    await clearCustomSession()
    try {
      await signOut()
    } catch(err) {
      // Ignore clerk signout errors if not logged in via clerk
    }
    window.location.href = '/login'
  }

  // Don't wrap auth pages, strict test player, public landing page, or dedicated portal layouts (admin/faculty)
  const isTestPlayer = pathname.startsWith('/mock-tests/') && pathname !== '/mock-tests'
  const isPublicLandingPage = pathname === '/'
  const isDedicatedPortal = pathname.startsWith('/admin') || pathname.startsWith('/faculty')
  
  if (pathname.startsWith('/login') || pathname.startsWith('/register') || isTestPlayer || isPublicLandingPage || isDedicatedPortal) {
    return <>{children}</>
  }

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-[#faf5ff] dark:bg-[#120a1f] relative">
      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 md:hidden" 
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`bg-[#060818] text-white flex flex-col transition-all duration-300 z-50 shrink-0
          ${isCollapsed ? 'md:w-20 w-72 max-w-[85vw]' : 'w-72 max-w-[85vw]'} 
          fixed md:relative inset-y-0 left-0 h-dvh
          ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Distinct Colored Brand Header Card */}
        <div className={`group h-16 shrink-0 flex items-center ${isCollapsed && !mobileMenuOpen ? 'justify-center px-3' : 'justify-between px-5'} border-b border-indigo-400/30 bg-gradient-to-r from-indigo-700 via-blue-700 to-indigo-800 shadow-sm`}>
          <Link href="/dashboard" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shadow-sm shrink-0">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            {(!isCollapsed || mobileMenuOpen) && (
              <span className="font-bold text-xl tracking-tight text-white truncate">ExamTrack</span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="md:hidden p-1.5 rounded-lg text-white/80 hover:bg-white/15 hover:text-white transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 h-0 px-4 py-5 space-y-1 overflow-y-auto overflow-x-hidden no-scrollbar">
          {navItems.filter(item => !disabledNavItems.includes(item.name)).map((item) => (
            <Link
              key={item.name}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`group flex items-center ${isCollapsed && !mobileMenuOpen ? 'justify-center px-0' : 'gap-3 px-3'} py-2 text-slate-300 rounded-md hover:bg-white/10 hover:text-white transition-all duration-200`}
              title={isCollapsed && !mobileMenuOpen ? item.name : undefined}
            >
              <item.icon className="w-5 h-5 text-slate-400 group-hover:text-white group-hover:scale-110 transition-all duration-300 shrink-0 drop-shadow-sm group-hover:drop-shadow-md" />
              {(!isCollapsed || mobileMenuOpen) && <span className="font-medium text-sm truncate">{item.name}</span>}
            </Link>
          ))}

          <Link
            href="/settings"
            onClick={() => setMobileMenuOpen(false)}
            className={`group flex items-center ${isCollapsed && !mobileMenuOpen ? 'justify-center px-0' : 'gap-3 px-3'} py-2 text-slate-300 rounded-md hover:bg-white/10 hover:text-white transition-all duration-200`}
            title={isCollapsed && !mobileMenuOpen ? "Settings" : undefined}
          >
            <Settings className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors shrink-0" />
            {(!isCollapsed || mobileMenuOpen) && <span className="font-medium text-sm truncate">Settings</span>}
          </Link>

          <button
            type="button"
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`group w-full hidden md:flex items-center ${isCollapsed && !mobileMenuOpen ? "justify-center px-0" : "gap-3 px-3"} py-2 text-slate-300 rounded-md hover:bg-white/10 hover:text-white transition-all duration-200`}
            title={isCollapsed && !mobileMenuOpen ? "Expand" : undefined}
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors shrink-0" /> : <ChevronLeft className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors shrink-0" />}
            {(!isCollapsed || mobileMenuOpen) && <span className="font-medium text-sm truncate">Collapse</span>}
          </button>
        </nav>
        
        <div className="p-4 space-y-2 shrink-0 bg-[#040e2b] border-t border-white/10">
          {user && (
            <Link
              href="/profile"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center ${isCollapsed && !mobileMenuOpen ? 'justify-center px-0 py-1.5' : 'gap-3 px-2 py-2'} rounded-xl hover:bg-white/10 transition-colors mb-1`}
              title="View Student Profile"
            >
              <div className="w-9 h-9 rounded-full bg-indigo-600 flex items-center justify-center text-white font-bold text-xs shrink-0">
                {user.name?.charAt(0)?.toUpperCase() || 'S'}
              </div>
              {(!isCollapsed || mobileMenuOpen) && (
                <div className="flex-1 overflow-hidden">
                  <div className="text-sm font-medium text-white truncate">{user.name}</div>
                  <div className="text-xs text-blue-300 truncate">
                    {user.email?.replace(/noemail_.*/, 'No Email')}
                  </div>
                </div>
              )}
            </Link>
          )}
          <form onSubmit={handleLogout}>
            <button
              type="submit"
              className={`group w-full flex items-center ${isCollapsed && !mobileMenuOpen ? 'justify-center px-0' : 'gap-3 px-3'} py-2 text-red-400 rounded-md hover:bg-red-500/20 hover:text-red-300 transition-all duration-200`}
              title={isCollapsed && !mobileMenuOpen ? "Logout" : undefined}
            >
              <LogOut className="w-5 h-5 text-red-400 group-hover:text-red-300 transition-colors shrink-0" />
              {(!isCollapsed || mobileMenuOpen) && <span className="font-medium">Logout</span>}
            </button>
          </form>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-dvh overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white dark:bg-[#0f172a] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 gap-2 z-10 shrink-0">
          <div className="flex items-center md:hidden min-w-0">
            <button onClick={() => setMobileMenuOpen(true)} className="mr-3 p-1.5 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Open navigation menu">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
            </button>
            <BookOpen className="w-5 h-5 text-indigo-600 dark:text-indigo-400 mr-2 shrink-0" />
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white truncate">ExamTrack</span>
          </div>
          
          <div className="flex items-center gap-3 sm:gap-4 ml-auto shrink-0">
            <ThemeToggle />
            {user && (
              <div className="flex flex-col items-end text-slate-700 dark:text-slate-200 hidden sm:flex">
                <span className="text-sm font-medium max-w-[160px] truncate">{user.name}</span>
              </div>
            )}
            <Link href="/profile" title="View Student Profile">
              <Avatar className="h-9 w-9 cursor-pointer">
                <AvatarFallback className="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200 font-bold text-xs">
                  {user?.name ? user.name.substring(0, 2).toUpperCase() : 'U'}
                </AvatarFallback>
              </Avatar>
            </Link>
          </div>
        </header>
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 bg-[#faf5ff] dark:bg-[#120a1f]">
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 15, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.99 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="h-full w-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  )
}
