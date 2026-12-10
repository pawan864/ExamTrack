'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  BookOpen,
  Palette,
  Sun,
  Moon,
  Check,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Download,
  FileText,
  Presentation,
  Sparkles,
  Lightbulb,
  MessageSquareText,
  Maximize2,
  Minimize2,
  User as UserIcon,
  LogOut,
  LayoutGrid,
} from 'lucide-react'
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

export default function LectureSlidesPlayer({
  title,
  platformName,
  subject,
  topic,
  sourceFileName,
  slides,
  teacherName = 'Faculty Presenter',
  teacherEmail = '',
  storageKey,
  onClose,
}: LectureSlidesPlayerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [showSpeakerNotes, setShowSpeakerNotes] = useState(true)
  const [showNavigator, setShowNavigator] = useState(true)
  const [headerCollapsed, setHeaderCollapsed] = useState(false)
  const [zoom, setZoom] = useState(100)
  const [isDark, setIsDark] = useState(false)
  const [selectedThemeId, setSelectedThemeId] = useState('indigo')
  const [selectedWallpaperId, setSelectedWallpaperId] = useState('clean')
  const [showColorPicker, setShowColorPicker] = useState(false)
  const [showProfileMenu, setShowProfileMenu] = useState(false)
  const [showDownloadMenu, setShowDownloadMenu] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [hydrated, setHydrated] = useState(false)

  const colorPickerRef = useRef<HTMLDivElement>(null)
  const profileMenuRef = useRef<HTMLDivElement>(null)
  const downloadMenuRef = useRef<HTMLDivElement>(null)

  const activeTheme = PLATFORM_THEMES.find((t) => t.id === selectedThemeId) || PLATFORM_THEMES[0]
  const activeWallpaper = PLATFORM_WALLPAPERS.find((w) => w.id === selectedWallpaperId) || PLATFORM_WALLPAPERS[0]

  // Close popups on outside click or Escape
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node
      if (showColorPicker && colorPickerRef.current && !colorPickerRef.current.contains(target)) {
        setShowColorPicker(false)
      }
      if (showProfileMenu && profileMenuRef.current && !profileMenuRef.current.contains(target)) {
        setShowProfileMenu(false)
      }
      if (showDownloadMenu && downloadMenuRef.current && !downloadMenuRef.current.contains(target)) {
        setShowDownloadMenu(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setShowColorPicker(false)
        setShowProfileMenu(false)
        setShowDownloadMenu(false)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [showColorPicker, showProfileMenu, showDownloadMenu])

  // Restore sessionStorage state on mount
  useEffect(() => {
    if (!storageKey || typeof window === 'undefined') {
      setHydrated(true)
      return
    }
    try {
      const raw = sessionStorage.getItem(storageKey)
      if (raw) {
        const saved = JSON.parse(raw)
        if (typeof saved.currentIndex === 'number' && saved.currentIndex >= 0 && saved.currentIndex < slides.length) {
          setCurrentIndex(saved.currentIndex)
        }
        if (typeof saved.showSpeakerNotes === 'boolean') setShowSpeakerNotes(saved.showSpeakerNotes)
        if (typeof saved.showNavigator === 'boolean') setShowNavigator(saved.showNavigator)
        if (typeof saved.zoom === 'number') setZoom(saved.zoom)
        if (typeof saved.isDark === 'boolean') setIsDark(saved.isDark)
        if (typeof saved.selectedThemeId === 'string') setSelectedThemeId(saved.selectedThemeId)
        if (typeof saved.selectedWallpaperId === 'string') setSelectedWallpaperId(saved.selectedWallpaperId)
      }
    } catch {
      // ignore invalid sessionStorage state
    } finally {
      setHydrated(true)
    }
  }, [storageKey, slides.length])

  // Persist sessionStorage state
  useEffect(() => {
    if (!hydrated || !storageKey || typeof window === 'undefined') return
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          currentIndex,
          showSpeakerNotes,
          showNavigator,
          zoom,
          isDark,
          selectedThemeId,
          selectedWallpaperId,
        })
      )
    } catch {
      // ignore storage quota errors
    }
  }, [
    hydrated,
    storageKey,
    currentIndex,
    showSpeakerNotes,
    showNavigator,
    zoom,
    isDark,
    selectedThemeId,
    selectedWallpaperId,
  ])

  const goPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev > 0 ? prev - 1 : prev))
  }, [])

  const goNext = useCallback(() => {
    setCurrentIndex((prev) => (prev < slides.length - 1 ? prev + 1 : prev))
  }, [slides.length])

  // Arrow keys navigation
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        goNext()
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        goPrev()
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [goNext, goPrev])

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen()
      } else {
        await document.exitFullscreen()
      }
    } catch {
      // ignore browser fullscreen restriction
    }
  }

  const currentSlide = slides[currentIndex] || slides[0]
  const progressPercent = slides.length > 0 ? Math.round(((currentIndex + 1) / slides.length) * 100) : 0

  const wallpaperStyle = activeWallpaper.getStyle(isDark, activeTheme)

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col overflow-hidden transition-colors duration-300"
      style={{
        backgroundColor: isDark ? activeTheme.pageBgDark : activeTheme.pageBgLight,
        color: isDark ? '#f1f5f9' : '#0f172a',
        ...wallpaperStyle,
      }}
    >
      {/* Decorative ambient blob */}
      <div
        className="pointer-events-none fixed -top-40 -right-40 w-[520px] h-[520px] rounded-full blur-3xl opacity-25"
        style={{ background: activeTheme.blobColor }}
      />

      {/* Header */}
      {!headerCollapsed ? (
        <header
          className={`relative z-30 bg-gradient-to-r ${activeTheme.headerFrom} ${activeTheme.headerVia} ${activeTheme.headerTo} text-white shadow-lg`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
            {/* Left: Platform + Title */}
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-xl bg-white/15 backdrop-blur-sm flex items-center justify-center border border-white/20 shrink-0">
                <Presentation className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/20 text-white">
                    {platformName || 'AI Lecture Deck'}
                  </span>
                  {subject && (
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-black/20 text-white/90">
                      {subject}
                    </span>
                  )}
                  {sourceFileName && (
                    <span className="hidden md:inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-full bg-white/10 text-white/85 truncate max-w-[200px]">
                      <FileText className="w-3 h-3 shrink-0" />
                      {sourceFileName}
                    </span>
                  )}
                </div>
                <h1 className="text-base sm:text-lg font-bold tracking-tight truncate mt-0.5">
                  {title}
                </h1>
              </div>
            </div>

            {/* Right controls */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Slide counter pill */}
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/15 border border-white/20 text-xs font-bold">
                <span>Slide {currentIndex + 1}</span>
                <span className="text-white/60">/</span>
                <span>{slides.length}</span>
              </div>

              {/* Zoom controls */}
              <div className="hidden md:flex items-center gap-1 bg-white/15 border border-white/20 rounded-xl px-1.5 py-1">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(80, z - 10))}
                  className="p-1 hover:bg-white/15 rounded-lg transition-colors"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-semibold px-1.5 min-w-[40px] text-center">{zoom}%</span>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(140, z + 10))}
                  className="p-1 hover:bg-white/15 rounded-lg transition-colors"
                  title="Zoom In"
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                </button>
                {zoom !== 100 && (
                  <button
                    type="button"
                    onClick={() => setZoom(100)}
                    className="p-1 hover:bg-white/15 rounded-lg transition-colors"
                    title="Reset Zoom"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Toggle Speaker Notes */}
              <button
                type="button"
                onClick={() => setShowSpeakerNotes((v) => !v)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  showSpeakerNotes
                    ? 'bg-white text-slate-900 border-white'
                    : 'bg-white/15 text-white border-white/20 hover:bg-white/25'
                }`}
                title="Toggle Teaching / Speaker Notes"
              >
                <MessageSquareText className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Notes</span>
              </button>

              {/* Toggle Slide Navigator */}
              <button
                type="button"
                onClick={() => setShowNavigator((v) => !v)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-xs font-semibold transition-colors ${
                  showNavigator
                    ? 'bg-white text-slate-900 border-white'
                    : 'bg-white/15 text-white border-white/20 hover:bg-white/25'
                }`}
                title="Toggle Slide Navigator"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Slides</span>
              </button>

              {/* Download Menu */}
              <div className="relative" ref={downloadMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowDownloadMenu((v) => !v)
                    setShowColorPicker(false)
                    setShowProfileMenu(false)
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-xs font-semibold transition-colors"
                  title="Download Slide Notes"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Export</span>
                </button>
                {showDownloadMenu && (
                  <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-700 py-1.5 z-50">
                    <button
                      type="button"
                      onClick={() => {
                        downloadLectureSlidesAsPdf({ title, subject, topic, platformName, slides })
                        setShowDownloadMenu(false)
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
                    >
                      <FileText className="w-4 h-4 text-rose-500" />
                      Download as PDF
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        downloadLectureSlidesAsDocx({ title, subject, topic, platformName, slides })
                        setShowDownloadMenu(false)
                      }}
                      className="w-full px-3.5 py-2.5 text-left text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2"
                    >
                      <BookOpen className="w-4 h-4 text-blue-500" />
                      Download Word (.docx)
                    </button>
                  </div>
                )}
              </div>

              {/* Theme & Wallpaper Picker */}
              <div className="relative" ref={colorPickerRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowColorPicker((v) => !v)
                    setShowProfileMenu(false)
                    setShowDownloadMenu(false)
                  }}
                  className="p-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 transition-colors"
                  title="Theme & Wallpaper"
                >
                  <Palette className="w-4 h-4" />
                </button>

                {showColorPicker && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-700 p-4 z-50 max-h-[78vh] overflow-y-auto">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Appearance
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsDark((d) => !d)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-semibold"
                      >
                        {isDark ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-indigo-600" />}
                        {isDark ? 'Light Mode' : 'Dark Mode'}
                      </button>
                    </div>

                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      Color Theme ({PLATFORM_THEMES.length})
                    </p>
                    <div className="grid grid-cols-5 gap-2 mb-4">
                      {PLATFORM_THEMES.map((theme) => (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => setSelectedThemeId(theme.id)}
                          title={theme.name}
                          className={`h-8 rounded-lg flex items-center justify-center border-2 transition-transform hover:scale-105 ${
                            selectedThemeId === theme.id ? 'border-slate-900 dark:border-white scale-105' : 'border-transparent'
                          }`}
                          style={{ backgroundColor: theme.swatch }}
                        >
                          {selectedThemeId === theme.id && <Check className="w-4 h-4 text-white drop-shadow" />}
                        </button>
                      ))}
                    </div>

                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      Wallpaper ({PLATFORM_WALLPAPERS.length})
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {PLATFORM_WALLPAPERS.map((wp) => (
                        <button
                          key={wp.id}
                          type="button"
                          onClick={() => setSelectedWallpaperId(wp.id)}
                          className={`px-2.5 py-1.5 rounded-lg text-left text-xs font-medium border transition-colors ${
                            selectedWallpaperId === wp.id
                              ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 font-semibold'
                              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          {wp.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Fullscreen */}
              <button
                type="button"
                onClick={toggleFullscreen}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 transition-colors"
                title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              {/* Profile Menu */}
              <div className="relative" ref={profileMenuRef}>
                <button
                  type="button"
                  onClick={() => {
                    setShowProfileMenu((v) => !v)
                    setShowColorPicker(false)
                    setShowDownloadMenu(false)
                  }}
                  className="w-8 h-8 rounded-xl bg-white/20 hover:bg-white/30 border border-white/25 flex items-center justify-center text-xs font-bold transition-colors"
                  title={teacherName}
                >
                  {teacherName.charAt(0).toUpperCase()}
                </button>
                {showProfileMenu && (
                  <div className="absolute right-0 mt-2 w-60 rounded-2xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-2xl border border-slate-200 dark:border-slate-700 p-3 z-50">
                    <div className="flex items-center gap-2.5 pb-2.5 border-b border-slate-100 dark:border-slate-800">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white font-bold text-sm"
                        style={{ backgroundColor: activeTheme.accent }}
                      >
                        <UserIcon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold truncate">{teacherName}</p>
                        {teacherEmail && <p className="text-[11px] text-slate-500 truncate">{teacherEmail}</p>}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onClose}
                      className="mt-2 w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Exit Lecture Slides
                    </button>
                  </div>
                )}
              </div>

              {/* Collapse header */}
              <button
                type="button"
                onClick={() => setHeaderCollapsed(true)}
                className="p-2 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 transition-colors"
                title="Collapse Header (Focus Presentation Mode)"
              >
                <ChevronUp className="w-4 h-4" />
              </button>

              {/* Exit */}
              <button
                type="button"
                onClick={onClose}
                className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-black/25 hover:bg-black/40 border border-white/20 text-xs font-bold transition-colors"
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </div>
          </div>

          {/* Slim progress bar */}
          <div className="h-1 w-full bg-black/15">
            <div
              className="h-full bg-white/90 transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </header>
      ) : (
        <div className="relative z-30 flex items-center justify-between px-4 py-2">
          <button
            type="button"
            onClick={() => setHeaderCollapsed(false)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-white shadow-lg"
            style={{ backgroundColor: activeTheme.accent }}
          >
            <ChevronDown className="w-3.5 h-3.5" />
            Show Toolbar ({currentIndex + 1}/{slides.length})
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-slate-900/80 text-white shadow-lg"
          >
            <X className="w-3.5 h-3.5" />
            Exit
          </button>
        </div>
      )}

      {/* Main Slide Workspace */}
      <main className="relative z-10 flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Slide Stage */}
          <div className={showNavigator ? 'lg:col-span-8 xl:col-span-9 space-y-4' : 'lg:col-span-12 space-y-4'}>
            {currentSlide ? (
              <div
                className={`rounded-3xl border shadow-2xl transition-all duration-200 overflow-hidden ${
                  isDark
                    ? 'bg-slate-900/90 border-slate-700/80'
                    : 'bg-white/95 border-slate-200/90'
                }`}
                style={{ fontSize: `${zoom}%` }}
              >
                {/* Top Slide Banner */}
                <div
                  className="px-6 sm:px-8 py-5 border-b flex flex-wrap items-center justify-between gap-3"
                  style={{
                    borderColor: isDark ? 'rgba(51,65,85,0.7)' : 'rgba(226,232,240,0.9)',
                    background: isDark ? activeTheme.softBgDark : activeTheme.softBgLight,
                  }}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="px-3 py-1 rounded-full text-xs font-extrabold text-white shadow-sm"
                      style={{ backgroundColor: activeTheme.accent }}
                    >
                      SLIDE {currentSlide.slideNumber || currentIndex + 1} OF {slides.length}
                    </span>
                    {topic && (
                      <span
                        className="text-xs font-semibold px-2.5 py-1 rounded-full"
                        style={{
                          color: isDark ? activeTheme.softTextDark : activeTheme.softTextLight,
                        }}
                      >
                        {topic}
                      </span>
                    )}
                  </div>
                  <div className="text-xs font-semibold opacity-70">
                    Use ← / → Arrow Keys to Teach
                  </div>
                </div>

                {/* Slide Body */}
                <div className="p-6 sm:p-10 space-y-6">
                  <div>
                    <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
                      {currentSlide.title}
                    </h2>
                    {currentSlide.subtitle && (
                      <p
                        className={`mt-2 text-sm sm:text-base font-medium ${
                          isDark ? 'text-slate-300' : 'text-slate-600'
                        }`}
                      >
                        {currentSlide.subtitle}
                      </p>
                    )}
                  </div>

                  {/* Bullet Points */}
                  {currentSlide.bulletPoints && currentSlide.bulletPoints.length > 0 && (
                    <ul className="space-y-3.5">
                      {currentSlide.bulletPoints.map((point, idx) => (
                        <li
                          key={idx}
                          className={`flex items-start gap-3.5 p-3.5 rounded-2xl border ${
                            isDark
                              ? 'bg-slate-800/60 border-slate-700/70 text-slate-100'
                              : 'bg-slate-50/90 border-slate-200/80 text-slate-800'
                          }`}
                        >
                          <span
                            className="mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center text-xs font-extrabold text-white shrink-0"
                            style={{ backgroundColor: activeTheme.accent }}
                          >
                            {idx + 1}
                          </span>
                          <span className="text-sm sm:text-base leading-relaxed font-medium">
                            {point}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Key Highlight & Example Boxes */}
                  {(currentSlide.keyHighlight || currentSlide.example) && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                      {currentSlide.keyHighlight && (
                        <div
                          className={`p-4 rounded-2xl border ${
                            isDark
                              ? 'bg-amber-950/30 border-amber-700/50 text-amber-100'
                              : 'bg-amber-50 border-amber-200 text-amber-950'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider mb-1.5 text-amber-600 dark:text-amber-400">
                            <Sparkles className="w-4 h-4" />
                            Key Highlight / Formula
                          </div>
                          <p className="text-sm leading-relaxed font-medium">
                            {currentSlide.keyHighlight}
                          </p>
                        </div>
                      )}

                      {currentSlide.example && (
                        <div
                          className={`p-4 rounded-2xl border ${
                            isDark
                              ? 'bg-emerald-950/30 border-emerald-700/50 text-emerald-100'
                              : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                          }`}
                        >
                          <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider mb-1.5 text-emerald-600 dark:text-emerald-400">
                            <Lightbulb className="w-4 h-4" />
                            Worked Example / Application
                          </div>
                          <p className="text-sm leading-relaxed font-medium">
                            {currentSlide.example}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Speaker / Teaching Notes */}
                  {showSpeakerNotes && currentSlide.speakerNotes && (
                    <div
                      className={`p-4 sm:p-5 rounded-2xl border-l-4 ${
                        isDark
                          ? 'bg-slate-800/80 border-slate-700 text-slate-200'
                          : 'bg-indigo-50/60 border-indigo-200 text-slate-700'
                      }`}
                      style={{ borderLeftColor: activeTheme.accent }}
                    >
                      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider mb-1.5">
                        <MessageSquareText className="w-4 h-4" style={{ color: activeTheme.accent }} />
                        Lecturer Teaching Script / Notes
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed">
                        {currentSlide.speakerNotes}
                      </p>
                    </div>
                  )}
                </div>

                {/* Slide Footer Navigation */}
                <div
                  className={`px-6 sm:px-8 py-4 border-t flex items-center justify-between gap-3 ${
                    isDark ? 'bg-slate-900/60 border-slate-800' : 'bg-slate-50/80 border-slate-200'
                  }`}
                >
                  <button
                    type="button"
                    onClick={goPrev}
                    disabled={currentIndex === 0}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition-all disabled:opacity-40 disabled:cursor-not-allowed ${
                      isDark
                        ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-white'
                        : 'border-slate-300 bg-white hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous Slide
                  </button>

                  <span className="text-xs font-bold opacity-75">
                    {currentIndex + 1} / {slides.length}
                  </span>

                  <button
                    type="button"
                    onClick={goNext}
                    disabled={currentIndex >= slides.length - 1}
                    className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold text-white shadow-md transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ backgroundColor: activeTheme.accent }}
                  >
                    Next Slide
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-12 text-center rounded-3xl bg-white/90 text-slate-700">
                No slides found in this lecture deck.
              </div>
            )}
          </div>

          {/* Right Slide Navigator Panel */}
          {showNavigator && (
            <aside
              className={`lg:col-span-4 xl:col-span-3 rounded-3xl border shadow-xl p-5 sticky top-4 ${
                isDark
                  ? 'bg-slate-900/90 border-slate-700/80'
                  : 'bg-white/95 border-slate-200/90'
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-extrabold flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4" style={{ color: activeTheme.accent }} />
                  Slide Navigator
                </h3>
                <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                  {slides.length} Slides
                </span>
              </div>

              {/* Compact Number Grid */}
              <div className="grid grid-cols-5 gap-2 mb-4">
                {slides.map((s, idx) => {
                  const isActive = idx === currentIndex
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      title={`Slide ${idx + 1}: ${s.title}`}
                      className={`h-9 rounded-xl text-xs font-bold border transition-all ${
                        isActive
                          ? 'text-white shadow-md scale-105 border-transparent'
                          : isDark
                            ? 'bg-slate-800 border-slate-700 text-slate-300 hover:bg-slate-700'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                      style={isActive ? { backgroundColor: activeTheme.accent } : undefined}
                    >
                      {idx + 1}
                    </button>
                  )
                })}
              </div>

              {/* Slide Outline List */}
              <p className="text-[11px] font-bold uppercase tracking-wider opacity-60 mb-2">
                Lecture Outline
              </p>
              <div className="space-y-1.5 max-h-[380px] overflow-y-auto pr-1">
                {slides.map((s, idx) => {
                  const isActive = idx === currentIndex
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`w-full text-left px-3 py-2 rounded-xl border text-xs transition-all flex items-start gap-2 ${
                        isActive
                          ? 'font-bold shadow-sm'
                          : isDark
                            ? 'border-slate-800 hover:bg-slate-800/70 text-slate-300'
                            : 'border-slate-100 hover:bg-slate-50 text-slate-700'
                      }`}
                      style={
                        isActive
                          ? {
                              backgroundColor: isDark ? activeTheme.softBgDark : activeTheme.softBgLight,
                              borderColor: activeTheme.accent,
                              color: isDark ? activeTheme.softTextDark : activeTheme.softTextLight,
                            }
                          : undefined
                      }
                    >
                      <span className="font-extrabold shrink-0">{idx + 1}.</span>
                      <span className="line-clamp-2">{s.title}</span>
                    </button>
                  )
                })}
              </div>
            </aside>
          )}
        </div>
      </main>
    </div>
  )
}
