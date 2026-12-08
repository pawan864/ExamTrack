'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ExternalLink, LayoutGrid, Clock } from 'lucide-react'
import { SUITE_PLATFORMS } from '@/lib/suite-platforms'

export function NavbarPlatformMenu() {
  const [open, setOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const handleOutside = (e: PointerEvent) => {
      const target = e.target as Node | null
      if (target && containerRef.current && !containerRef.current.contains(target)) {
        setOpen(false)
      }
    }
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', handleOutside, true)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', handleOutside, true)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [open])

  return (
    <div
      ref={containerRef}
      className="relative h-20 flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`flex items-center gap-1.5 cursor-pointer transition-colors font-medium text-sm ${
          open
            ? 'text-teal-700 dark:text-teal-400'
            : 'text-slate-700 dark:text-slate-300 hover:text-teal-700 dark:hover:text-teal-400'
        }`}
      >
        <LayoutGrid className="w-4 h-4 text-teal-600 dark:text-teal-400" />
        <span>Platform</span>
        <ChevronDown
          className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="absolute top-full left-1/2 -translate-x-1/2 w-[380px] bg-[#fdf7f0] dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 z-50 p-4 space-y-2">
          <div className="px-2 pb-1 text-[11px] font-extrabold text-slate-800 dark:text-slate-300 tracking-widest uppercase">
            ExamTrack Suite Platforms
          </div>

          {SUITE_PLATFORMS.map((platform, idx) =>
            platform.href ? (
              <a
                key={platform.id}
                href={platform.href}
                onClick={() => setOpen(false)}
                className="group/item flex items-center justify-between gap-3 p-2.5 rounded-xl hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-full ${platform.accentBg} flex items-center justify-center shrink-0 font-bold text-xs ${platform.accentText}`}
                  >
                    0{idx + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors truncate">
                      {platform.name}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                      {platform.category}
                    </div>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-slate-400 group-hover/item:text-teal-600 shrink-0 transition-colors" />
              </a>
            ) : (
              <div
                key={platform.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/70 dark:border-amber-900/40"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-full ${platform.accentBg} flex items-center justify-center shrink-0 font-bold text-xs ${platform.accentText}`}
                  >
                    0{idx + 1}
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 dark:text-white truncate">
                      {platform.name}
                    </div>
                    <div className="text-xs text-slate-600 dark:text-slate-400 truncate">
                      {platform.category}
                    </div>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 border border-amber-300/70 dark:border-amber-700/60 shrink-0">
                  <Clock className="w-3 h-3" />
                  Coming Soon
                </span>
              </div>
            )
          )}
        </div>
      )}
    </div>
  )
}
