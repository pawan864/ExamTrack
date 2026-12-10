'use client'

import { useState, useEffect, useRef } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  LogOut,
  RotateCcw,
  Maximize,
  Minimize,
  LayoutGrid,
  Plus,
  Minus,
  Moon,
  Sun,
  Palette,
  Check,
  Image as ImageIcon,
  Download,
  FileText,
  BookOpen,
  Sparkles,
  Lightbulb,
  PenTool,
  Eraser,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PLATFORM_THEMES, PLATFORM_WALLPAPERS } from '@/lib/platform-themes'
import { downloadLectureSlidesAsPdf, downloadLectureSlidesAsDocx } from '@/lib/export-questions'

export interface LectureSlideItem {
  _id?: string
  slideNumber: number
  title: string
  subtitle?: string
  bulletPoints: string[]
  keyHighlight?: string
  example?: string
  speakerNotes?: string
}

interface LectureSlidesPlayerProps {
  title: string
  platformName: string
  subject: string
  topic: string
  sourceFileName?: string
  slides: LectureSlideItem[]
  teacherName?: string
  teacherEmail?: string
  storageKey?: string
  onClose: () => void
}

function renderTheoryPoint(point: string, accentColor: string, isDark: boolean) {
  const colonIdx = point.indexOf(':')
  const hasLeadTerm = colonIdx > 0 && colonIdx <= 42 && !point.slice(0, colonIdx).includes('http')

  if (hasLeadTerm) {
    const term = point.slice(0, colonIdx).trim()
    const body = point.slice(colonIdx + 1).trim()
    return (
      <div className="leading-relaxed text-sm sm:text-base md:text-[17px] text-slate-800 dark:text-slate-100">
        <span
          className="font-bold mr-1.5"
          style={{ color: isDark ? '#e2e8f0' : accentColor }}
        >
          {term}:
        </span>
        <span>{body}</span>
      </div>
    )
  }

  return (
    <div className="leading-relaxed text-sm sm:text-base md:text-[17px] text-slate-800 dark:text-slate-100">
      {point}
    </div>
  )
}

export default function LectureSlidesPlayer({
  title,
  platformName = 'GenZ Career Wing',
  subject,
  topic,
  sourceFileName,
  slides,
  teacherName = 'Faculty',
  storageKey,
  onClose,
}: LectureSlidesPlayerProps) {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0)
  const [showNotesMap, setShowNotesMap] = useState<Record<number, boolean>>({})
  const [revealAllNotes, setRevealAllNotes] = useState(false)
  const [boardNotes, setBoardNotes] = useState<Record<number, string>>({})
  const [showScratchpad, setShowScratchpad] = useState(false)
  const [isFinished, setIsFinished] = useState(false)
  const [hydratedStorageKey, setHydratedStorageKey] = useState<string | null>(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const [colorPickerOpen, setColorPickerOpen] = useState(false)
  const [pickerTab, setPickerTab] = useState<'colors' | 'wallpapers'>('colors')
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const colorPickerRef = useRef<HTMLDivElement>(null)
  const profileMenuRef = useRef<HTMLDivElement>(null)
  const [cardScale, setCardScale] = useState(1)
  const [isDark, setIsDark] = useState(false)
  const [themeId, setThemeId] = useState('royal-purple')
  const [wallpaperId, setWallpaperId] = useState('default')
  const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false)

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains('dark'))
    const savedTheme = localStorage.getItem('examPlatformThemeColor')
    if (savedTheme && PLATFORM_THEMES.some((t) => t.id === savedTheme)) {
      setThemeId(savedTheme)
    }
    const savedWallpaper = localStorage.getItem('examPlatformWallpaper')
    if (savedWallpaper && PLATFORM_WALLPAPERS.some((w) => w.id === savedWallpaper)) {
      setWallpaperId(savedWallpaper)
    }
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  // Close color picker or profile dropdown whenever user clicks outside or presses Escape
  useEffect(() => {
    if (!colorPickerOpen && !menuOpen) return

    const handleOutsideClick = (event: PointerEvent) => {
      const target = event.target as Node | null
      if (!target) return

      if (colorPickerOpen && colorPickerRef.current && !colorPickerRef.current.contains(target)) {
        setColorPickerOpen(false)
      }
      if (menuOpen && profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setMenuOpen(false)
      }
    }

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setColorPickerOpen(false)
        setMenuOpen(false)
      }
    }

    document.addEventListener('pointerdown', handleOutsideClick, true)
    document.addEventListener('keydown', handleEscape)
    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick, true)
      document.removeEventListener('keydown', handleEscape)
    }
  }, [colorPickerOpen, menuOpen])

  // Restore active slide & notes state from sessionStorage so refresh stays on the exact slide
  useEffect(() => {
    if (!storageKey) return
    try {
      const saved = sessionStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (
          typeof parsed.currentSlideIndex === 'number' &&
          parsed.currentSlideIndex >= 0 &&
          parsed.currentSlideIndex < slides.length
        ) {
          setCurrentSlideIndex(parsed.currentSlideIndex)
        }
        if (parsed.showNotesMap && typeof parsed.showNotesMap === 'object') {
          setShowNotesMap(parsed.showNotesMap)
        }
        if (typeof parsed.revealAllNotes === 'boolean') setRevealAllNotes(parsed.revealAllNotes)
        if (parsed.boardNotes && typeof parsed.boardNotes === 'object') setBoardNotes(parsed.boardNotes)
        if (typeof parsed.showScratchpad === 'boolean') setShowScratchpad(parsed.showScratchpad)
        if (typeof parsed.isFinished === 'boolean') setIsFinished(parsed.isFinished)
      }
    } catch {
      // Ignore corrupt sessionStorage
    } finally {
      setHydratedStorageKey(storageKey)
    }
  }, [storageKey, slides.length])

  useEffect(() => {
    if (!storageKey || hydratedStorageKey !== storageKey) return
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          currentSlideIndex,
          showNotesMap,
          revealAllNotes,
          boardNotes,
          showScratchpad,
          isFinished,
        })
      )
    } catch {
      // Ignore storage errors
    }
  }, [
    storageKey,
    hydratedStorageKey,
    currentSlideIndex,
    showNotesMap,
    revealAllNotes,
    boardNotes,
    showScratchpad,
    isFinished,
  ])

  // Keyboard navigation (Left / Right arrows when not typing in textarea)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        setCurrentSlideIndex((p) => Math.min(slides.length - 1, p + 1))
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setCurrentSlideIndex((p) => Math.max(0, p - 1))
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [slides.length])

  const activeTheme = PLATFORM_THEMES.find((t) => t.id === themeId) || PLATFORM_THEMES[0]
  const activeWallpaper = PLATFORM_WALLPAPERS.find((w) => w.id === wallpaperId) || PLATFORM_WALLPAPERS[0]
  const activeBackgroundStyle = activeWallpaper.getStyle(isDark, activeTheme)

  const toggleDarkMode = () => {
    const nextDark = !document.documentElement.classList.contains('dark')
    if (nextDark) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
    setIsDark(nextDark)
  }

  const handleSelectColorTheme = (id: string) => {
    setThemeId(id)
    localStorage.setItem('examPlatformThemeColor', id)
  }

  const handleSelectWallpaper = (id: string) => {
    setWallpaperId(id)
    localStorage.setItem('examPlatformWallpaper', id)
  }

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen?.()
      } else {
        await document.exitFullscreen?.()
      }
    } catch {
      // Ignore fullscreen denial
    }
  }

  const handleExitClick = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(() => {})
    }
    onClose()
  }

  const handleReset = () => {
    setShowNotesMap({})
    setRevealAllNotes(false)
    setBoardNotes({})
    setShowScratchpad(false)
    setCurrentSlideIndex(0)
    setIsFinished(false)
    if (storageKey) {
      try {
        sessionStorage.removeItem(storageKey)
      } catch {
        // Ignore storage errors
      }
    }
  }

  const handleClearBoardNote = () => {
    setBoardNotes((prev) => {
      const next = { ...prev }
      delete next[currentSlideIndex]
      return next
    })
  }

  const handleToggleSlideNotes = () => {
    setShowNotesMap((prev) => ({
      ...prev,
      [currentSlideIndex]: !prev[currentSlideIndex],
    }))
  }

  if (!slides.length) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center"
        style={{ background: isDark ? activeTheme.pageBgDark : activeTheme.pageBgLight }}
      >
        <p className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
          No slides found in this AI Lecture deck.
        </p>
        <Button
          onClick={handleExitClick}
          style={{ backgroundColor: activeTheme.accent }}
          className="text-white"
        >
          Back to Online Lecture Creation
        </Button>
      </div>
    )
  }

  const currentSlide = slides[currentSlideIndex] || slides[0]
  const totalSlides = slides.length
  const progressPercent = Math.round(((currentSlideIndex + 1) / totalSlides) * 100)
  const isSpeakerNotesVisible = Boolean(showNotesMap[currentSlideIndex] || revealAllNotes)

  const headerPrimaryLabel = title || 'AI Lecture Notes'
  const headerTopic = topic && topic !== headerPrimaryLabel ? topic : ''

  return (
    <div
      className="fixed inset-0 z-50 h-dvh w-screen overflow-hidden flex flex-col transition-colors duration-300"
      style={activeBackgroundStyle}
    >
      {/* Decorative soft background waves (for Clean Theme) */}
      {wallpaperId === 'default' && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          <div
            className="absolute -bottom-32 -left-24 w-[520px] h-[320px] rounded-full blur-2xl opacity-25 dark:opacity-15"
            style={{ backgroundColor: activeTheme.blobColor }}
          />
          <div
            className="absolute -bottom-24 right-[-10%] w-[620px] h-[340px] rounded-full blur-2xl opacity-25 dark:opacity-15"
            style={{ backgroundColor: activeTheme.blobColor }}
          />
        </div>
      )}

      {/* FLOATING EXPAND BUTTON WHEN TOP NAVBAR IS COLLAPSED */}
      {isHeaderCollapsed && (
        <button
          type="button"
          onClick={() => setIsHeaderCollapsed(false)}
          title="Show Top Bar"
          style={{ backgroundColor: activeTheme.accent }}
          className="fixed top-3 right-4 z-30 w-9 h-9 rounded-full shadow-lg border border-white/30 text-white flex items-center justify-center hover:scale-105 transition-transform cursor-pointer"
        >
          <ChevronDown className="w-4 h-4" />
        </button>
      )}

      {/* TOP THEMED HEADER BANNER (Exact match to ExamPlatformPlayer) */}
      {!isHeaderCollapsed && (
        <header
          className="relative z-20 shrink-0 text-white shadow-lg rounded-b-2xl sm:rounded-b-[24px] transition-all duration-300"
          style={{
            background: `linear-gradient(to right, ${activeTheme.headerFrom}, ${activeTheme.headerVia}, ${activeTheme.headerTo})`,
          }}
        >
          <div className="max-w-[1440px] mx-auto px-3 sm:px-8 py-2 sm:py-3.5 flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2 sm:gap-3">
            {/* Left: Logo + Brand + Meta Info */}
            <div className="flex items-center gap-2 sm:gap-3.5 min-w-0 w-full sm:w-auto sm:flex-initial">
              <div className="w-8 h-7 sm:w-11 sm:h-10 shrink-0 flex items-center justify-center">
                <svg viewBox="0 0 64 52" className="w-8 h-7 sm:w-11 sm:h-10 drop-shadow-md" fill="none">
                  <path d="M32 4L4 16L32 28L60 16L32 4Z" fill="#FFFFFF" />
                  <path d="M14 21V31C14 35 22 39 32 39C42 39 50 35 50 31V21L32 28.5L14 21Z" fill="#E9D5FF" />
                  <path d="M56 18V32" stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round" />
                  <circle cx="56" cy="34" r="2.5" fill="#FACC15" />
                  <path
                    d="M8 33C16 33 25 36 32 42C39 36 48 33 56 33V45C48 45 39 47 32 51C25 47 16 45 8 45V33Z"
                    fill="#FBBF24"
                  />
                  <path
                    d="M11 35C18 35 25 38 32 43C39 38 46 35 53 35V42.5C46 42.5 39 44.5 32 48.5C25 44.5 18 42.5 11 42.5V35Z"
                    fill="#FEF3C7"
                  />
                </svg>
              </div>

              <div className="min-w-0 flex-1 sm:flex-initial">
                <h1 className="text-base sm:text-2xl font-extrabold tracking-tight text-white leading-tight truncate">
                  {platformName || 'GenZ Career Wing'}
                </h1>
                <div className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 text-[11px] sm:text-sm text-white/90 mt-0.5 font-medium">
                  <span className="truncate max-w-full">{headerPrimaryLabel}</span>
                  {subject && (
                    <>
                      <span className="text-white/50">|</span>
                      <span className="truncate max-w-full">Subject: {subject}</span>
                    </>
                  )}
                  {headerTopic && (
                    <>
                      <span className="text-white/50">|</span>
                      <span className="text-[#fde047] font-semibold break-words">Topic: {headerTopic}</span>
                    </>
                  )}
                  <span className="px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] sm:text-[11px] font-semibold text-white">
                    Whiteboard Notes
                  </span>
                  {sourceFileName && (
                    <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-[10px] sm:text-[11px] font-medium text-white/90 truncate max-w-[180px]">
                      {sourceFileName}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Right: Card Size (- / +), Dark Mode, 20-Color Picker, Teacher Profile, Exit, Collapse */}
            <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1 sm:gap-3 relative w-full sm:w-auto pt-1.5 sm:pt-0 border-t border-white/15 sm:border-t-0">
              {/* - and + Card Size Controls */}
              <div className="flex items-center gap-0.5 sm:gap-1 bg-white/10 border border-white/20 rounded-lg sm:rounded-xl px-1 sm:px-1.5 py-0.5 sm:py-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setCardScale((s) => Math.max(0.7, +(s - 0.05).toFixed(2)))}
                  disabled={cardScale <= 0.7}
                  title="Decrease board size"
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-md sm:rounded-lg flex items-center justify-center text-white hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <Minus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
                <span className="text-[10px] sm:text-xs font-bold text-white/95 w-7 sm:w-10 text-center select-none">
                  {Math.round(cardScale * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => setCardScale((s) => Math.min(1.25, +(s + 0.05).toFixed(2)))}
                  disabled={cardScale >= 1.25}
                  title="Increase board size"
                  className="w-6 h-6 sm:w-7 sm:h-7 rounded-md sm:rounded-lg flex items-center justify-center text-white hover:bg-white/20 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <Plus className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>
              </div>

              {/* Dark Mode Toggle Button */}
              <button
                type="button"
                onClick={toggleDarkMode}
                title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                className="w-7 h-7 sm:w-9 sm:h-9 rounded-lg sm:rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
              >
                {isDark ? <Sun className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-amber-300" /> : <Moon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
              </button>

              {/* 20-Color Platform Theme Picker */}
              <div ref={colorPickerRef} className="sm:relative">
                <button
                  type="button"
                  onClick={() => {
                    setColorPickerOpen((p) => !p)
                    setMenuOpen(false)
                  }}
                  title="Change Platform Color & Wallpaper (20 themes)"
                  className="h-7 sm:h-9 px-1.5 sm:px-2.5 rounded-lg sm:rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 flex items-center gap-1 sm:gap-2 text-white transition-colors cursor-pointer shrink-0"
                >
                  <Palette className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  <span
                    className="w-3 h-3 sm:w-3.5 sm:h-3.5 rounded-full border border-white/80 shrink-0"
                    style={{ backgroundColor: activeTheme.swatch }}
                  />
                </button>

                {colorPickerOpen && (
                  <div className="absolute right-0 top-full mt-2 w-[min(320px,calc(100vw-1.75rem))] sm:w-80 max-h-[75vh] overflow-y-auto bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 p-3.5 sm:p-4 z-50">
                    {/* Tab Switcher: Colors (20) | Wallpapers (20) */}
                    <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl mb-3">
                      <button
                        type="button"
                        onClick={() => setPickerTab('colors')}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          pickerTab === 'colors'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                        }`}
                      >
                        <Palette className="w-3.5 h-3.5" /> Colors ({PLATFORM_THEMES.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setPickerTab('wallpapers')}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          pickerTab === 'wallpapers'
                            ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-800'
                        }`}
                      >
                        <ImageIcon className="w-3.5 h-3.5" /> Wallpapers ({PLATFORM_WALLPAPERS.length})
                      </button>
                    </div>

                    {pickerTab === 'colors' ? (
                      <>
                        <div className="flex items-center justify-between mb-2.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Theme Color
                          </span>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {activeTheme.name}
                          </span>
                        </div>
                        <div className="grid grid-cols-5 gap-2.5">
                          {PLATFORM_THEMES.map((t) => {
                            const isSelectedTheme = t.id === activeTheme.id
                            return (
                              <button
                                key={t.id}
                                type="button"
                                onClick={() => handleSelectColorTheme(t.id)}
                                title={t.name}
                                className={`w-11 h-10 rounded-xl flex items-center justify-center transition-transform hover:scale-110 cursor-pointer border-2 ${
                                  isSelectedTheme
                                    ? 'border-slate-900 dark:border-white scale-105 shadow-md'
                                    : 'border-white dark:border-slate-800 shadow-sm'
                                }`}
                                style={{
                                  background: `linear-gradient(135deg, ${t.headerFrom}, ${t.swatch})`,
                                }}
                              >
                                {isSelectedTheme && <Check className="w-4 h-4 text-white drop-shadow" />}
                              </button>
                            )
                          })}
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex items-center justify-between mb-2.5">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Background Wallpaper
                          </span>
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {activeWallpaper.name}
                          </span>
                        </div>
                        <div className="grid grid-cols-4 gap-2 max-h-64 overflow-y-auto pr-1">
                          {PLATFORM_WALLPAPERS.map((w) => {
                            const isSelectedWp = w.id === activeWallpaper.id
                            return (
                              <button
                                key={w.id}
                                type="button"
                                onClick={() => handleSelectWallpaper(w.id)}
                                title={w.name}
                                className={`group flex flex-col items-center gap-1 rounded-xl p-1 border transition-all cursor-pointer ${
                                  isSelectedWp
                                    ? 'border-slate-900 dark:border-white bg-slate-100 dark:bg-slate-800'
                                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-400'
                                }`}
                              >
                                <div
                                  className="w-full h-10 rounded-lg relative flex items-center justify-center overflow-hidden border border-black/10"
                                  style={w.getStyle(isDark, activeTheme)}
                                >
                                  {isSelectedWp && (
                                    <span className="w-5 h-5 rounded-full bg-slate-900/75 text-white flex items-center justify-center">
                                      <Check className="w-3 h-3" />
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] font-medium text-slate-700 dark:text-slate-300 truncate w-full text-center">
                                  {w.name}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Teacher Profile + Controls */}
              <div ref={profileMenuRef} className="flex items-center gap-1 sm:gap-4 border-l border-white/20 sm:border-white/25 pl-1.5 sm:pl-4 relative shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen((prev) => !prev)
                    setColorPickerOpen(false)
                  }}
                  className="flex items-center gap-1 sm:gap-3 text-left rounded-lg sm:rounded-xl px-1 sm:px-2 py-0.5 sm:py-1 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <div className="w-7 h-7 sm:w-10 sm:h-10 rounded-full bg-white/95 border-2 border-white/80 flex items-center justify-center overflow-hidden shadow-sm shrink-0">
                    <span className="font-extrabold text-xs sm:text-base" style={{ color: activeTheme.accent }}>
                      {teacherName ? teacherName.charAt(0).toUpperCase() : 'T'}
                    </span>
                  </div>
                  <div className="leading-tight hidden sm:block">
                    <div className="text-xs text-white/75 font-medium">Teacher:</div>
                    <div className="text-sm sm:text-base font-bold text-white flex items-center gap-1.5">
                      <span className="truncate max-w-[130px] sm:max-w-[170px]">{teacherName}</span>
                      <ChevronDown className="w-4 h-4 text-white/80" />
                    </div>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-white/80 sm:hidden" />
                </button>

                <button
                  type="button"
                  onClick={handleExitClick}
                  title="Back to Online Lecture Creation"
                  className="inline-flex items-center justify-center gap-1 sm:gap-1.5 w-7 h-7 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-xs font-semibold text-white transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Exit</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsHeaderCollapsed(true)
                    setMenuOpen(false)
                    setColorPickerOpen(false)
                  }}
                  title="Collapse Top Bar (Show only Whiteboard Card)"
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
                >
                  <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                </button>

                {menuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 sm:w-64 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50">
                    <button
                      type="button"
                      onClick={() => {
                        setRevealAllNotes((p) => !p)
                        setMenuOpen(false)
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      {revealAllNotes ? (
                        <EyeOff className="w-4 h-4" style={{ color: activeTheme.accent }} />
                      ) : (
                        <Eye className="w-4 h-4" style={{ color: activeTheme.accent }} />
                      )}
                      {revealAllNotes ? 'Hide All Teaching Notes' : 'Show All Teaching Notes'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setPaletteOpen((p) => !p)
                        setMenuOpen(false)
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LayoutGrid className="w-4 h-4" style={{ color: activeTheme.accent }} />
                      {paletteOpen ? 'Hide Slide Navigator' : 'Jump to Slide'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowScratchpad((p) => !p)
                        setMenuOpen(false)
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <PenTool className="w-4 h-4" style={{ color: activeTheme.accent }} />
                      {showScratchpad ? 'Hide Board Pad' : 'Show Board Pad'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        downloadLectureSlidesAsPdf({ title, subject, topic, platformName, slides })
                        setMenuOpen(false)
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <FileText className="w-4 h-4 text-rose-500" />
                      Download Notes (PDF)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        downloadLectureSlidesAsDocx({ title, subject, topic, platformName, slides })
                        setMenuOpen(false)
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <Download className="w-4 h-4 text-blue-600" />
                      Download Notes (Word)
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        toggleFullscreen()
                        setMenuOpen(false)
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      {isFullscreen ? (
                        <Minimize className="w-4 h-4" style={{ color: activeTheme.accent }} />
                      ) : (
                        <Maximize className="w-4 h-4" style={{ color: activeTheme.accent }} />
                      )}
                      {isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Mode'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleReset()
                        setMenuOpen(false)
                      }}
                      className="w-full px-4 py-2.5 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" style={{ color: activeTheme.accent }} />
                      Reset Lecture Session
                    </button>
                    <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                    <button
                      type="button"
                      onClick={handleExitClick}
                      className="w-full px-4 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2.5 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      Back to Online Lecture Creation
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>
      )}

      {/* MAIN CENTERED CONTENT (Exact mirror of ExamPlatformPlayer container) */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-3 sm:px-6 py-3 sm:py-4 overflow-hidden">
        {isFinished ? (
          <div className="w-full max-w-[1440px] flex-1 max-h-full flex flex-col bg-white dark:bg-slate-900 rounded-[24px] shadow-[0_20px_60px_rgba(15,23,42,0.12)] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-7 space-y-4 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 shrink-0">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Lecture Completed — Full Theoretical Summary
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Reviewed all {totalSlides} lecture boards
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button
                  variant="outline"
                  onClick={() => downloadLectureSlidesAsPdf({ title, subject, topic, platformName, slides })}
                  className="gap-2"
                >
                  <FileText className="w-4 h-4 text-rose-500" /> Download PDF
                </Button>
                <Button
                  variant="outline"
                  onClick={() => downloadLectureSlidesAsDocx({ title, subject, topic, platformName, slides })}
                  className="gap-2"
                >
                  <Download className="w-4 h-4 text-blue-600" /> Download DOCX
                </Button>
                <Button
                  variant="outline"
                  onClick={handleReset}
                  style={{ borderColor: activeTheme.accent, color: isDark ? activeTheme.softTextDark : activeTheme.accent }}
                  className="gap-2"
                >
                  <RotateCcw className="w-4 h-4" /> Teach Again
                </Button>
                <Button
                  onClick={handleExitClick}
                  style={{ backgroundColor: activeTheme.accent }}
                  className="text-white hover:opacity-90"
                >
                  Back to Online Lecture Creation
                </Button>
              </div>
            </div>

            <div className="space-y-4 flex-1 min-h-0 overflow-y-auto pr-1">
              {slides.map((s, sIdx) => (
                <div
                  key={sIdx}
                  className="rounded-2xl p-5 border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                      <span className="mr-2" style={{ color: isDark ? activeTheme.softTextDark : activeTheme.accent }}>
                        Board {sIdx + 1}.
                      </span>
                      {s.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => {
                        setCurrentSlideIndex(sIdx)
                        setIsFinished(false)
                      }}
                      className="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 hover:bg-white dark:hover:bg-slate-900 cursor-pointer shrink-0"
                    >
                      Open Board
                    </button>
                  </div>
                  {s.subtitle && (
                    <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">
                      {s.subtitle}
                    </p>
                  )}
                  {s.bulletPoints?.length > 0 && (
                    <div className="space-y-1.5 pl-3 border-l-2" style={{ borderColor: activeTheme.accent }}>
                      {s.bulletPoints.map((pt, pIdx) => (
                        <p key={pIdx} className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                          • {pt}
                        </p>
                      ))}
                    </div>
                  )}
                  {s.keyHighlight && (
                    <p className="text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 rounded-xl border border-amber-200/80 dark:border-amber-800/50">
                      Key Formula / Rule: {s.keyHighlight}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div
            style={{
              zoom: cardScale,
              maxWidth: `min(calc(96vw / ${cardScale}), ${Math.round(1440 * cardScale)}px)`,
              maxHeight: `calc(100% / ${cardScale})`,
            }}
            className="w-full flex-1 flex flex-col bg-white dark:bg-slate-900 rounded-[20px] sm:rounded-[26px] shadow-[0_20px_60px_rgba(15,23,42,0.12)] border border-slate-200/80 dark:border-slate-800 p-3.5 sm:p-7 overflow-hidden transition-all duration-150"
          >
            {/* TOP STRIP: Total Slides + Progress Bar (Exact mirror of ExamPlatformPlayer) */}
            <div
              className="rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 flex flex-row items-center justify-between gap-3 shrink-0 transition-colors duration-300"
              style={{ backgroundColor: isDark ? activeTheme.softBgDark : activeTheme.softBgLight }}
            >
              <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
                <div
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full text-white flex items-center justify-center font-extrabold text-base sm:text-lg shadow-sm shrink-0"
                  style={{ backgroundColor: activeTheme.accent }}
                >
                  <BookOpen className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div>
                  <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                    Total Lecture Slides
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    {totalSlides}
                  </div>
                </div>
              </div>

              <div className="hidden sm:block h-8 w-px bg-slate-300/60 dark:bg-slate-700" />

              <div className="flex-1 sm:max-w-sm min-w-0">
                <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>
                    Slide {currentSlideIndex + 1} of {totalSlides}
                  </span>
                  <span className="text-xs font-bold opacity-75">{progressPercent}%</span>
                </div>
                <div
                  className="w-full h-2.5 rounded-full overflow-hidden"
                  style={{ backgroundColor: isDark ? '#334155' : activeTheme.trackLight }}
                >
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${progressPercent}%`, backgroundColor: activeTheme.accent }}
                  />
                </div>
              </div>
            </div>

            {/* Optional Quick Slide Jump Bar (toggled from Teacher menu or footer Jump button) */}
            {paletteOpen && (
              <div
                className="mt-3 p-2.5 rounded-2xl border border-slate-200/70 dark:border-slate-700 flex flex-wrap gap-1.5 shrink-0"
                style={{ backgroundColor: isDark ? activeTheme.softBgDark : activeTheme.softBgLight }}
              >
                {slides.map((s, idx) => {
                  const isCurrent = idx === currentSlideIndex
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentSlideIndex(idx)}
                      title={`Slide ${idx + 1}: ${s.title}`}
                      style={
                        isCurrent
                          ? { backgroundColor: activeTheme.accent, color: '#ffffff' }
                          : undefined
                      }
                      className={`px-2.5 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isCurrent
                          ? 'ring-2 ring-offset-1 ring-slate-300 dark:ring-slate-600'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:border-slate-400'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  )
                })}
              </div>
            )}

            {/* THEORETICAL WHITEBOARD AREA (Replaces MCQ Question & 4 Options cleanly) */}
            <div className="flex-1 min-h-0 flex flex-col overflow-y-auto py-3">
              <div
                className="flex-1 rounded-2xl border-2 p-5 sm:p-7 md:p-8 flex flex-col justify-between gap-5 shadow-inner"
                style={{
                  borderColor: isDark ? 'rgba(51,65,85,0.9)' : '#e2e8f0',
                  backgroundColor: isDark ? '#0b1220' : '#fcfdfe',
                  backgroundImage: isDark
                    ? 'radial-gradient(rgba(148,163,184,0.12) 1px, transparent 1px)'
                    : 'radial-gradient(rgba(148,163,184,0.25) 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
              >
                {/* Top of Whiteboard: Concept Tag + Heading + Underline */}
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-full"
                        style={{
                          backgroundColor: isDark ? activeTheme.softBgDark : activeTheme.softBgLight,
                          color: isDark ? activeTheme.softTextDark : activeTheme.softTextLight,
                        }}
                      >
                        Lecture Board {currentSlide.slideNumber || currentSlideIndex + 1}
                      </span>
                      {subject && (
                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          {subject}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500 hidden sm:inline">
                      Theoretical Whiteboard • Use ← / → keys to switch boards
                    </span>
                  </div>

                  <div className="pb-3 border-b-2" style={{ borderColor: activeTheme.accent }}>
                    <h2 className="text-xl sm:text-2xl md:text-[28px] font-extrabold text-slate-900 dark:text-white leading-snug break-words">
                      {currentSlide.title}
                    </h2>
                    {currentSlide.subtitle && (
                      <p className="mt-1 text-sm sm:text-base font-medium text-slate-600 dark:text-slate-300">
                        {currentSlide.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Continuous Theoretical Board Content (No 4 MCQ option boxes) */}
                  {currentSlide.bulletPoints && currentSlide.bulletPoints.length > 0 && (
                    <div className="mt-5 space-y-4 pl-3 sm:pl-5 border-l-[3px]" style={{ borderColor: activeTheme.accent }}>
                      {currentSlide.bulletPoints.map((point, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <span
                            className="mt-2.5 w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: activeTheme.accent }}
                          />
                          {renderTheoryPoint(point, activeTheme.accent, isDark)}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Highlighted Formula / Theorem & Classroom Worked Example */}
                  {(currentSlide.keyHighlight || currentSlide.example) && (
                    <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
                      {currentSlide.keyHighlight && (
                        <div className="rounded-xl border-l-4 border-amber-500 bg-amber-50/90 dark:bg-amber-950/30 border border-amber-200/80 dark:border-amber-800/50 p-4">
                          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-400 mb-1.5">
                            <Sparkles className="w-4 h-4" /> Key Formula / Core Principle
                          </div>
                          <p className="text-sm sm:text-base font-medium leading-relaxed text-amber-950 dark:text-amber-100 whitespace-pre-line">
                            {currentSlide.keyHighlight}
                          </p>
                        </div>
                      )}

                      {currentSlide.example && (
                        <div className="rounded-xl border-l-4 border-emerald-500 bg-emerald-50/90 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50 p-4">
                          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1.5">
                            <Lightbulb className="w-4 h-4" /> Classroom Example / Application
                          </div>
                          <p className="text-sm sm:text-base font-medium leading-relaxed text-emerald-950 dark:text-emerald-100 whitespace-pre-line">
                            {currentSlide.example}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Speaker / Teacher Explanation Script (toggled like Answer key) */}
                  {isSpeakerNotesVisible && currentSlide.speakerNotes && (
                    <div
                      className="mt-5 rounded-xl border p-4 bg-indigo-50/75 dark:bg-slate-900/90 border-indigo-200 dark:border-slate-700"
                    >
                      <div
                        className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider mb-1.5"
                        style={{ color: isDark ? activeTheme.softTextDark : activeTheme.accent }}
                      >
                        <BookOpen className="w-4 h-4" /> Teacher Explanation Notes
                      </div>
                      <p className="text-sm sm:text-base leading-relaxed text-slate-700 dark:text-slate-200 whitespace-pre-line">
                        {currentSlide.speakerNotes}
                      </p>
                    </div>
                  )}

                  {/* Optional Teacher Live Whiteboard Scratchpad */}
                  {showScratchpad && (
                    <div className="mt-5">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                          <PenTool className="w-3.5 h-3.5" style={{ color: activeTheme.accent }} />
                          Live Whiteboard Notes (Board {currentSlideIndex + 1})
                        </span>
                      </div>
                      <textarea
                        rows={3}
                        value={boardNotes[currentSlideIndex] || ''}
                        onChange={(e) =>
                          setBoardNotes((prev) => ({
                            ...prev,
                            [currentSlideIndex]: e.target.value,
                          }))
                        }
                        placeholder="Write extra derivations, definitions, or class examples live on this board..."
                        className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-y"
                      />
                    </div>
                  )}
                </div>

                {/* Whiteboard Marker Tray Aesthetic Footer */}
                <div className="pt-2 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
                  <span>{platformName} • Classroom Whiteboard View</span>
                  <div className="flex items-center gap-1.5">
                    <span className="w-5 h-1.5 rounded-full bg-slate-800 dark:bg-slate-300" />
                    <span className="w-5 h-1.5 rounded-full bg-blue-600" />
                    <span className="w-5 h-1.5 rounded-full bg-rose-500" />
                    <span className="w-5 h-1.5 rounded-full bg-emerald-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* FOOTER BUTTONS: < Previous, Clear Board Note / Board Pad / Notes / Jump ... Next > (Exact mirror of ExamPlatformPlayer) */}
            <div className="mt-3 sm:mt-4 pt-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setCurrentSlideIndex((p) => Math.max(0, p - 1))}
                  disabled={currentSlideIndex === 0}
                  style={{
                    backgroundColor: isDark ? activeTheme.softBgDark : activeTheme.softBgLight,
                    color: isDark ? activeTheme.softTextDark : activeTheme.softTextLight,
                  }}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-5 py-2 sm:py-2.5 rounded-xl font-semibold text-xs sm:text-base transition-opacity hover:opacity-90 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => setShowScratchpad((p) => !p)}
                  className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-semibold text-xs sm:text-base transition-colors cursor-pointer ${
                    showScratchpad
                      ? 'bg-indigo-100 hover:bg-indigo-200 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-200'
                      : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
                  }`}
                >
                  <PenTool className="w-4 h-4" />
                  <span className="hidden sm:inline">{showScratchpad ? 'Hide Board Pad' : 'Board Pad'}</span>
                </button>

                {showScratchpad && (
                  <button
                    type="button"
                    onClick={handleClearBoardNote}
                    disabled={!boardNotes[currentSlideIndex]?.trim()}
                    className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-base transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <Eraser className="w-4 h-4" />
                    Clear
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleToggleSlideNotes}
                  className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-semibold text-xs sm:text-base transition-colors cursor-pointer ${
                    isSpeakerNotesVisible
                      ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300'
                  }`}
                >
                  {isSpeakerNotesVisible ? (
                    <>
                      <EyeOff className="w-4 h-4" /> Hide Notes
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" /> Teaching Notes
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setPaletteOpen((p) => !p)}
                  className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-base transition-colors cursor-pointer"
                >
                  <LayoutGrid className="w-4 h-4" />
                  <span className="hidden md:inline">Slides</span>
                </button>
              </div>

              {currentSlideIndex === totalSlides - 1 ? (
                <button
                  type="button"
                  onClick={() => setIsFinished(true)}
                  style={{ backgroundColor: activeTheme.accent }}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl hover:opacity-90 text-white font-semibold text-xs sm:text-base shadow-md transition-opacity cursor-pointer"
                >
                  Finish
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrentSlideIndex((p) => Math.min(totalSlides - 1, p + 1))}
                  style={{ backgroundColor: activeTheme.accent }}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl hover:opacity-90 text-white font-semibold text-xs sm:text-base shadow-md transition-opacity cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
