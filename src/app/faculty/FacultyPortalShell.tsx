'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import LogoutButton from '@/components/auth/LogoutButton'
import PasswordChangeModal from './PasswordChangeModal'
import { FacultySidebarNav } from './FacultySidebarNav'
import { FacultyHeaderProfile } from './FacultyHeaderProfile'
import { ThemeToggle } from '@/components/ThemeToggle'

export default function FacultyPortalShell({
  user,
  children,
}: {
  user: any
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()

  // Close mobile drawer automatically on route change
  useEffect(() => {
    setSidebarOpen(false)
  }, [pathname])

  const sidebarBody = (
    <>
      <div className="p-4 sm:p-5 bg-gradient-to-r from-[#1e1b4b] to-[#312e81] border-b border-indigo-400/30 flex items-center justify-between shadow-sm">
        <Link href="/faculty" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center shadow-sm shrink-0">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-xl tracking-tight text-white">Educator</span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors"
          aria-label="Close navigation menu"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <FacultySidebarNav />

      <div className="p-4 bg-[#022c22]">
        <Link
          href="/faculty/settings-security"
          className="flex items-center gap-3 mb-3 px-2 py-2 rounded-xl hover:bg-emerald-900/50 transition-colors"
          title="View My Profile"
        >
          {user?.profilePhoto ? (
            <img
              src={user.profilePhoto}
              alt={user?.name || 'Faculty'}
              className="w-10 h-10 rounded-full object-cover border border-emerald-400/50 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {user?.name?.charAt(0)?.toUpperCase() || 'F'}
            </div>
          )}
          <div className="flex-1 overflow-hidden">
            <div className="text-sm font-medium text-white truncate">{user?.name}</div>
            <div className="text-xs text-emerald-300 truncate">
              {user?.facultyId || user?.email?.replace(/noemail_.*/, 'No Email')}
            </div>
          </div>
        </Link>

        <form className="w-full">
          <LogoutButton variant="faculty" />
        </form>
      </div>
    </>
  )

  return (
    <div className="flex h-dvh w-full bg-[#f8fafc] dark:bg-slate-950 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-[#064e3b] text-emerald-50 flex-col shrink-0 transition-all duration-300 relative z-20">
        {sidebarBody}
      </aside>

      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile / Android Slide-Over Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#064e3b] text-emerald-50 flex flex-col transition-transform duration-300 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarBody}
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-dvh min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h2 className="text-base sm:text-lg font-semibold text-slate-800 dark:text-slate-100 truncate">
              Faculty Portal
            </h2>
          </div>

          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <ThemeToggle />
            <FacultyHeaderProfile user={user} />
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 lg:p-8 relative">
          {user?.needsPasswordChange && <PasswordChangeModal />}
          <AnimatePresence mode="wait">
            <motion.div
              key={pathname}
              initial={{ opacity: 0, y: 15, scale: 0.99 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -15, scale: 0.99 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className="h-full w-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  )
}
