'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X, ChevronRight, LayoutGrid, ExternalLink, Clock } from 'lucide-react'
import { SUITE_PLATFORMS } from '@/lib/suite-platforms'

export function MobileHomeNav() {
  const [open, setOpen] = useState(false)

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        className="p-2 rounded-lg text-slate-700 dark:text-slate-200 hover:bg-slate-200/60 dark:hover:bg-slate-800 transition-colors"
        aria-label="Toggle mobile menu"
      >
        {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {open && (
        <div className="fixed inset-x-0 top-16 sm:top-20 bg-[#fcfaf5] dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-2xl z-50 px-4 py-5 space-y-4 max-h-[calc(100dvh-4rem)] overflow-y-auto">
          <div className="space-y-1">
            <Link
              href="/careers"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span>Careers</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              href="/about/team"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span>Leadership Team</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              href="/about/locations"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span>Global Presence</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              href="/contact/sales"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span>Sales & Enterprise</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              href="/contact-administrator"
              onClick={() => setOpen(false)}
              className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span>Support Helpdesk</span>
              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-2 px-3 text-xs font-extrabold uppercase tracking-widest text-slate-500 dark:text-slate-400">
              <LayoutGrid className="w-3.5 h-3.5 text-teal-600" />
              <span>Platform</span>
            </div>
            <div className="space-y-1">
              {SUITE_PLATFORMS.map((platform) =>
                platform.href ? (
                  <a
                    key={platform.id}
                    href={platform.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <span>{platform.name}</span>
                    <ExternalLink className="w-4 h-4 text-teal-600" />
                  </a>
                ) : (
                  <div
                    key={platform.id}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-sm font-semibold text-slate-500 dark:text-slate-400 bg-amber-50/50 dark:bg-amber-950/20"
                  >
                    <span>{platform.name}</span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase text-amber-700 dark:text-amber-300">
                      <Clock className="w-3 h-3" /> Coming Soon
                    </span>
                  </div>
                )
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-2 gap-3">
            <Link
              href="/login"
              onClick={() => setOpen(false)}
              className="text-center py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 font-semibold text-sm text-slate-800 dark:text-slate-200"
            >
              Login
            </Link>
            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="text-center py-2.5 rounded-xl bg-[#0f766e] text-white font-semibold text-sm shadow-sm"
            >
              Register
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
