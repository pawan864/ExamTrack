'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { GraduationCap, Search, Bell, Menu, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { ThemeToggle } from '@/components/ThemeToggle'
import LogoutButton from '@/components/auth/LogoutButton'
import { AdminSidebarNav } from './AdminSidebarNav'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'

export default function AdminPortalShell({
  user,
  children,
}: {
  user: any
  children: React.ReactNode
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    setSidebarOpen(false)
  }, [pathname])

  const displayName = user?.name || 'Admin'
  const displaySub = user?.adminId || user?.email?.replace(/noemail_.*/, 'No Email') || 'Administrator'

  const sidebarBody = (
    <>
      {/* Distinct Colored Admin Logo Card */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-[#1e3a8a] to-[#1d4ed8] border-b border-blue-400/30 flex items-center justify-between shrink-0 shadow-sm">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-sm shrink-0">
            <GraduationCap className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight text-white">LMS Admin</span>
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

      <AdminSidebarNav />

      {/* Bottom Profile Card (Name + Admin ID/Email only) + Logout */}
      <div className="p-4 bg-[#111827] border-t border-slate-800/80 shrink-0">
        <Link
          href="/admin/profile"
          className="flex items-center gap-3 mb-3 px-2 py-2 rounded-xl hover:bg-slate-800/70 transition-colors"
          title="View Admin Profile"
        >
          {user?.profilePhoto ? (
            <img
              src={user.profilePhoto}
              alt={displayName}
              className="w-10 h-10 rounded-full object-cover border border-blue-400/50 shrink-0"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="flex-1 overflow-hidden">
            <div className="text-sm font-medium text-white truncate">{displayName}</div>
            <div className="text-xs text-blue-300 truncate">{displaySub}</div>
          </div>
        </Link>

        <LogoutButton variant="admin" />
      </div>
    </>
  )

  return (
    <div className="h-dvh w-full overflow-hidden bg-[#f8fafc] dark:bg-[#020817] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[260px] bg-[#1a2233] text-slate-300 flex-col shrink-0 h-dvh border-none">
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
        className={`fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#1a2233] text-slate-300 flex flex-col h-dvh transition-transform duration-300 lg:hidden ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {sidebarBody}
      </aside>

      {/* Admin Main Content */}
      <main className="flex-1 flex flex-col h-dvh min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="h-16 sm:h-[76px] flex items-center justify-between px-3 sm:px-6 lg:px-8 gap-2 sm:gap-4 bg-white dark:bg-[#0f172a] shrink-0 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="w-6 h-6" />
            </button>

            {/* Responsive Search Bar */}
            <div className="relative flex-1 max-w-[400px] min-w-0">
              <Search className="w-4 h-4 sm:w-[18px] sm:h-[18px] absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search anything..."
                className="w-full bg-[#f3f4f6] dark:bg-slate-800 text-xs sm:text-[15px] font-normal border-none rounded-lg pl-9 sm:pl-11 pr-3 sm:pr-4 py-2 sm:py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow text-slate-800 dark:text-slate-100 placeholder:text-slate-400"
              />
            </div>
          </div>

          {/* Right Header Items */}
          <div className="flex items-center gap-2.5 sm:gap-5 shrink-0">
            <ThemeToggle />

            <Link
              href="/admin/announcements"
              className="relative text-slate-500 hover:text-slate-700 dark:text-slate-300 dark:hover:text-white p-1"
              title="Announcements"
            >
              <Bell className="w-5 h-5 sm:w-[22px] sm:h-[22px]" />
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-[10px] font-bold text-white rounded-full flex items-center justify-center border-2 border-white dark:border-[#0f172a]">
                3
              </span>
            </Link>

            <Link
              href="/admin/profile"
              className="flex items-center gap-2 sm:gap-3 cursor-pointer border-l border-slate-200 dark:border-slate-800 pl-2.5 sm:pl-5"
              title="Admin Profile"
            >
              <Avatar className="w-8 h-8 sm:w-9 sm:h-9">
                <AvatarImage src={user?.profilePhoto || ''} />
                <AvatarFallback className="bg-[#1a2233] dark:bg-blue-600 text-white text-xs">
                  {displayName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="hidden sm:inline text-[15px] font-medium text-slate-700 dark:text-slate-200 max-w-[120px] truncate">
                {displayName}
              </span>
            </Link>
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto overflow-x-hidden">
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
