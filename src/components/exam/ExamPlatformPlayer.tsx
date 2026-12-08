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
  CheckCircle2,
  XCircle,
  Maximize,
  Minimize,
  LayoutGrid,
  Eraser,
  Plus,
  Minus,
  Moon,
  Sun,
  Palette,
  Check,
  Image as ImageIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface ExamPlatformQuestion {
  type?: 'mcq' | 'subjective'
  question: string
  options: string[]
  correctAnswer: number
  modelAnswer?: string
  marks?: number
}

interface PlatformTheme {
  id: string
  name: string
  swatch: string
  headerFrom: string
  headerVia: string
  headerTo: string
  accent: string
  accentHover: string
  softBgLight: string
  softBgDark: string
  softTextLight: string
  softTextDark: string
  trackLight: string
  pageBgLight: string
  pageBgDark: string
  blobColor: string
}

const PLATFORM_THEMES: PlatformTheme[] = [
  { id: 'royal-purple', name: 'Royal Purple', swatch: '#6d28d9', headerFrom: '#311773', headerVia: '#5321b5', headerTo: '#43198c', accent: '#5b21b6', accentHover: '#4c1d95', softBgLight: '#f4f1ff', softBgDark: '#1e1633', softTextLight: '#5b21b6', softTextDark: '#ddd6fe', trackLight: '#e3dcff', pageBgLight: 'linear-gradient(135deg, #e9e3ff 0%, #f3efff 50%, #e4dcff 100%)', pageBgDark: 'linear-gradient(135deg, #0f0a1f 0%, #151029 50%, #0d091a 100%)', blobColor: '#a855f7' },
  { id: 'ocean-blue', name: 'Ocean Blue', swatch: '#2563eb', headerFrom: '#1e3a8a', headerVia: '#1d4ed8', headerTo: '#2563eb', accent: '#2563eb', accentHover: '#1d4ed8', softBgLight: '#eff6ff', softBgDark: '#13203d', softTextLight: '#1d4ed8', softTextDark: '#bfdbfe', trackLight: '#dbeafe', pageBgLight: 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 50%, #e0f2fe 100%)', pageBgDark: 'linear-gradient(135deg, #071226 0%, #0d1b36 50%, #071022 100%)', blobColor: '#3b82f6' },
  { id: 'indigo-night', name: 'Indigo Night', swatch: '#4f46e5', headerFrom: '#1e1b4b', headerVia: '#3730a3', headerTo: '#4338ca', accent: '#4f46e5', accentHover: '#4338ca', softBgLight: '#eef2ff', softBgDark: '#171738', softTextLight: '#4338ca', softTextDark: '#c7d2fe', trackLight: '#e0e7ff', pageBgLight: 'linear-gradient(135deg, #e0e7ff 0%, #eef2ff 50%, #e8eaf6 100%)', pageBgDark: 'linear-gradient(135deg, #09091f 0%, #121233 50%, #08081a 100%)', blobColor: '#6366f1' },
  { id: 'emerald-green', name: 'Emerald Green', swatch: '#059669', headerFrom: '#064e3b', headerVia: '#047857', headerTo: '#059669', accent: '#059669', accentHover: '#047857', softBgLight: '#ecfdf5', softBgDark: '#0d2920', softTextLight: '#047857', softTextDark: '#a7f3d0', trackLight: '#d1fae5', pageBgLight: 'linear-gradient(135deg, #d1fae5 0%, #ecfdf5 50%, #d9f99d 100%)', pageBgDark: 'linear-gradient(135deg, #051a14 0%, #0a291f 50%, #041410 100%)', blobColor: '#10b981' },
  { id: 'teal-breeze', name: 'Teal Breeze', swatch: '#0d9488', headerFrom: '#134e4a', headerVia: '#0f766e', headerTo: '#0d9488', accent: '#0d9488', accentHover: '#0f766e', softBgLight: '#f0fdfa', softBgDark: '#0d2828', softTextLight: '#0f766e', softTextDark: '#99f6e4', trackLight: '#ccfbf1', pageBgLight: 'linear-gradient(135deg, #ccfbf1 0%, #f0fdfa 50%, #cffafe 100%)', pageBgDark: 'linear-gradient(135deg, #061919 0%, #0b2626 50%, #051414 100%)', blobColor: '#14b8a6' },
  { id: 'cyan-sky', name: 'Cyan Sky', swatch: '#0891b2', headerFrom: '#164e63', headerVia: '#0e7490', headerTo: '#0891b2', accent: '#0891b2', accentHover: '#0e7490', softBgLight: '#ecfeff', softBgDark: '#0e2833', softTextLight: '#0e7490', softTextDark: '#a5f3fc', trackLight: '#cffafe', pageBgLight: 'linear-gradient(135deg, #cffafe 0%, #ecfeff 50%, #e0f2fe 100%)', pageBgDark: 'linear-gradient(135deg, #061820 0%, #0b2530 50%, #05131a 100%)', blobColor: '#06b6d4' },
  { id: 'sky-horizon', name: 'Sky Horizon', swatch: '#0284c7', headerFrom: '#0c4a6e', headerVia: '#0369a1', headerTo: '#0284c7', accent: '#0284c7', accentHover: '#0369a1', softBgLight: '#f0f9ff', softBgDark: '#0e2438', softTextLight: '#0369a1', softTextDark: '#bae6fd', trackLight: '#e0f2fe', pageBgLight: 'linear-gradient(135deg, #e0f2fe 0%, #f0f9ff 50%, #dbeafe 100%)', pageBgDark: 'linear-gradient(135deg, #051626 0%, #0b2238 50%, #04111e 100%)', blobColor: '#0ea5e9' },
  { id: 'crimson-red', name: 'Crimson Red', swatch: '#dc2626', headerFrom: '#7f1d1d', headerVia: '#b91c1c', headerTo: '#dc2626', accent: '#dc2626', accentHover: '#b91c1c', softBgLight: '#fef2f2', softBgDark: '#301215', softTextLight: '#b91c1c', softTextDark: '#fecaca', trackLight: '#fee2e2', pageBgLight: 'linear-gradient(135deg, #fee2e2 0%, #fef2f2 50%, #ffe4e6 100%)', pageBgDark: 'linear-gradient(135deg, #1f080a 0%, #2d0e11 50%, #1a0608 100%)', blobColor: '#ef4444' },
  { id: 'rose-pink', name: 'Rose Pink', swatch: '#e11d48', headerFrom: '#881337', headerVia: '#be123c', headerTo: '#e11d48', accent: '#e11d48', accentHover: '#be123c', softBgLight: '#fff1f2', softBgDark: '#30121e', softTextLight: '#be123c', softTextDark: '#fecdd3', trackLight: '#ffe4e6', pageBgLight: 'linear-gradient(135deg, #ffe4e6 0%, #fff1f2 50%, #fce7f3 100%)', pageBgDark: 'linear-gradient(135deg, #1f0711 0%, #2e0d1a 50%, #19050e 100%)', blobColor: '#f43f5e' },
  { id: 'magenta-berry', name: 'Magenta Berry', swatch: '#c026d3', headerFrom: '#701a75', headerVia: '#a21caf', headerTo: '#c026d3', accent: '#c026d3', accentHover: '#a21caf', softBgLight: '#fdf4ff', softBgDark: '#2c1233', softTextLight: '#a21caf', softTextDark: '#f5d0fe', trackLight: '#fae8ff', pageBgLight: 'linear-gradient(135deg, #fae8ff 0%, #fdf4ff 50%, #f3e8ff 100%)', pageBgDark: 'linear-gradient(135deg, #1b0821 0%, #290e30 50%, #15061a 100%)', blobColor: '#d946ef' },
  { id: 'hot-pink', name: 'Hot Pink', swatch: '#db2777', headerFrom: '#831843', headerVia: '#be185d', headerTo: '#db2777', accent: '#db2777', accentHover: '#be185d', softBgLight: '#fdf2f8', softBgDark: '#2f1224', softTextLight: '#be185d', softTextDark: '#fbcfe8', trackLight: '#fce7f3', pageBgLight: 'linear-gradient(135deg, #fce7f3 0%, #fdf2f8 50%, #ffe4e6 100%)', pageBgDark: 'linear-gradient(135deg, #1f0716 0%, #2e0c21 50%, #190511 100%)', blobColor: '#ec4899' },
  { id: 'deep-violet', name: 'Deep Violet', swatch: '#7c3aed', headerFrom: '#4c1d95', headerVia: '#6d28d9', headerTo: '#7c3aed', accent: '#7c3aed', accentHover: '#6d28d9', softBgLight: '#f5f3ff', softBgDark: '#201538', softTextLight: '#6d28d9', softTextDark: '#ddd6fe', trackLight: '#ede9fe', pageBgLight: 'linear-gradient(135deg, #ede9fe 0%, #f5f3ff 50%, #e0e7ff 100%)', pageBgDark: 'linear-gradient(135deg, #120926 0%, #1c1038 50%, #0e071f 100%)', blobColor: '#8b5cf6' },
  { id: 'amber-gold', name: 'Amber Gold', swatch: '#d97706', headerFrom: '#78350f', headerVia: '#b45309', headerTo: '#d97706', accent: '#d97706', accentHover: '#b45309', softBgLight: '#fffbeb', softBgDark: '#2d1f0d', softTextLight: '#b45309', softTextDark: '#fde68a', trackLight: '#fef3c7', pageBgLight: 'linear-gradient(135deg, #fef3c7 0%, #fffbeb 50%, #ffedd5 100%)', pageBgDark: 'linear-gradient(135deg, #1c1205 0%, #2b1d09 50%, #170f04 100%)', blobColor: '#f59e0b' },
  { id: 'sunset-orange', name: 'Sunset Orange', swatch: '#ea580c', headerFrom: '#7c2d12', headerVia: '#c2410c', headerTo: '#ea580c', accent: '#ea580c', accentHover: '#c2410c', softBgLight: '#fff7ed', softBgDark: '#2e180d', softTextLight: '#c2410c', softTextDark: '#fed7aa', trackLight: '#ffedd5', pageBgLight: 'linear-gradient(135deg, #ffedd5 0%, #fff7ed 50%, #fef3c7 100%)', pageBgDark: 'linear-gradient(135deg, #1e0d05 0%, #2e1509 50%, #170a04 100%)', blobColor: '#f97316' },
  { id: 'forest-green', name: 'Forest Green', swatch: '#16a34a', headerFrom: '#14532d', headerVia: '#15803d', headerTo: '#16a34a', accent: '#16a34a', accentHover: '#15803d', softBgLight: '#f0fdf4', softBgDark: '#0f2918', softTextLight: '#15803d', softTextDark: '#bbf7d0', trackLight: '#dcfce7', pageBgLight: 'linear-gradient(135deg, #dcfce7 0%, #f0fdf4 50%, #d1fae5 100%)', pageBgDark: 'linear-gradient(135deg, #061a0e 0%, #0c2916 50%, #05140b 100%)', blobColor: '#22c55e' },
  { id: 'lime-olive', name: 'Lime Olive', swatch: '#65a30d', headerFrom: '#365314', headerVia: '#4d7c0f', headerTo: '#65a30d', accent: '#65a30d', accentHover: '#4d7c0f', softBgLight: '#f7fee7', softBgDark: '#1c290e', softTextLight: '#4d7c0f', softTextDark: '#d9f99d', trackLight: '#ecfccb', pageBgLight: 'linear-gradient(135deg, #ecfccb 0%, #f7fee7 50%, #dcfce7 100%)', pageBgDark: 'linear-gradient(135deg, #101a05 0%, #192609 50%, #0d1404 100%)', blobColor: '#84cc16' },
  { id: 'slate-charcoal', name: 'Slate Charcoal', swatch: '#475569', headerFrom: '#0f172a', headerVia: '#1e293b', headerTo: '#334155', accent: '#334155', accentHover: '#1e293b', softBgLight: '#f1f5f9', softBgDark: '#161e2e', softTextLight: '#334155', softTextDark: '#cbd5e1', trackLight: '#e2e8f0', pageBgLight: 'linear-gradient(135deg, #e2e8f0 0%, #f8fafc 50%, #e2e8f0 100%)', pageBgDark: 'linear-gradient(135deg, #060911 0%, #0f172a 50%, #05080f 100%)', blobColor: '#64748b' },
  { id: 'midnight-navy', name: 'Midnight Navy', swatch: '#1e40af', headerFrom: '#0f172a', headerVia: '#1e3a8a', headerTo: '#1e40af', accent: '#1e40af', accentHover: '#1e3a8a', softBgLight: '#eff6ff', softBgDark: '#101d3b', softTextLight: '#1e3a8a', softTextDark: '#93c5fd', trackLight: '#dbeafe', pageBgLight: 'linear-gradient(135deg, #dbeafe 0%, #eff6ff 50%, #e0e7ff 100%)', pageBgDark: 'linear-gradient(135deg, #050b1c 0%, #0b1633 50%, #040917 100%)', blobColor: '#2563eb' },
  { id: 'plum-wine', name: 'Plum Wine', swatch: '#9333ea', headerFrom: '#581c87', headerVia: '#7e22ce', headerTo: '#9333ea', accent: '#9333ea', accentHover: '#7e22ce', softBgLight: '#faf5ff', softBgDark: '#231236', softTextLight: '#7e22ce', softTextDark: '#e9d5ff', trackLight: '#f3e8ff', pageBgLight: 'linear-gradient(135deg, #f3e8ff 0%, #faf5ff 50%, #fae8ff 100%)', pageBgDark: 'linear-gradient(135deg, #160726 0%, #220d38 50%, #11051f 100%)', blobColor: '#a855f7' },
  { id: 'coral-copper', name: 'Coral Copper', swatch: '#c2410c', headerFrom: '#431407', headerVia: '#9a3412', headerTo: '#c2410c', accent: '#c2410c', accentHover: '#9a3412', softBgLight: '#fff7ed', softBgDark: '#2b150c', softTextLight: '#9a3412', softTextDark: '#fdba74', trackLight: '#ffedd5', pageBgLight: 'linear-gradient(135deg, #fed7aa 0%, #fff7ed 50%, #fee2e2 100%)', pageBgDark: 'linear-gradient(135deg, #1a0a04 0%, #291208 50%, #140803 100%)', blobColor: '#ea580c' },
]

interface PlatformWallpaper {
  id: string
  name: string
  getStyle: (isDark: boolean, theme: PlatformTheme) => React.CSSProperties
}

const svgUri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

const PLATFORM_WALLPAPERS: PlatformWallpaper[] = [
  {
    id: 'default',
    name: 'Clean Theme',
    getStyle: (isDark, theme) => ({
      background: isDark ? theme.pageBgDark : theme.pageBgLight,
    }),
  },
  {
    id: 'math-grid',
    name: 'Graph Grid',
    getStyle: (isDark, theme) => {
      const line = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(99,102,241,0.12)'
      return {
        backgroundColor: isDark ? '#0b1020' : '#f8faff',
        backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px), ${isDark ? theme.pageBgDark : theme.pageBgLight}`,
        backgroundSize: '28px 28px, 28px 28px, 100% 100%',
      }
    },
  },
  {
    id: 'dot-matrix',
    name: 'Study Dots',
    getStyle: (isDark, theme) => {
      const dot = isDark ? 'rgba(255,255,255,0.16)' : 'rgba(79,70,229,0.22)'
      return {
        backgroundColor: isDark ? '#0e111b' : '#f9fafb',
        backgroundImage: `radial-gradient(${dot} 1.4px, transparent 1.4px), ${isDark ? theme.pageBgDark : theme.pageBgLight}`,
        backgroundSize: '22px 22px, 100% 100%',
      }
    },
  },
  {
    id: 'ruled-paper',
    name: 'Notebook',
    getStyle: (isDark) => {
      const line = isDark ? 'rgba(148,163,184,0.12)' : 'rgba(59,130,246,0.15)'
      const margin = isDark ? 'rgba(248,113,113,0.2)' : 'rgba(239,68,68,0.22)'
      return {
        backgroundColor: isDark ? '#0f172a' : '#fffdf7',
        backgroundImage: `linear-gradient(90deg, transparent 56px, ${margin} 56px, ${margin} 58px, transparent 58px), repeating-linear-gradient(0deg, transparent, transparent 29px, ${line} 30px)`,
      }
    },
  },
  {
    id: 'blueprint-edu',
    name: 'Blueprint',
    getStyle: (isDark) => {
      const major = isDark ? 'rgba(56,189,248,0.18)' : 'rgba(255,255,255,0.22)'
      const minor = isDark ? 'rgba(56,189,248,0.07)' : 'rgba(255,255,255,0.1)'
      return {
        backgroundColor: isDark ? '#061a33' : '#1e40af',
        backgroundImage: `linear-gradient(${major} 1.5px, transparent 1.5px), linear-gradient(90deg, ${major} 1.5px, transparent 1.5px), linear-gradient(${minor} 1px, transparent 1px), linear-gradient(90deg, ${minor} 1px, transparent 1px)`,
        backgroundSize: '80px 80px, 80px 80px, 16px 16px, 16px 16px',
      }
    },
  },
  {
    id: 'chalkboard',
    name: 'Chalkboard',
    getStyle: (isDark) => ({
      backgroundColor: isDark ? '#0b2219' : '#143d2d',
      backgroundImage: `radial-gradient(circle at 20% 25%, rgba(255,255,255,0.08), transparent 45%), radial-gradient(circle at 80% 75%, rgba(255,255,255,0.06), transparent 50%), ${svgUri(
        `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><path d="M0 40h80M40 0v80" stroke="rgba(255,255,255,0.04)" stroke-width="1"/></svg>`
      )}`,
      backgroundSize: '100% 100%, 100% 100%, 80px 80px',
    }),
  },
  {
    id: 'hex-science',
    name: 'Hex STEM',
    getStyle: (isDark, theme) => {
      const stroke = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(79,70,229,0.12)'
      return {
        backgroundColor: isDark ? '#0b1120' : '#f4f6ff',
        backgroundImage: `${svgUri(
          `<svg xmlns="http://www.w3.org/2000/svg" width="56" height="100" viewBox="0 0 56 100"><path d="M28 66L0 50L0 16L28 0L56 16L56 50L28 66L28 100" fill="none" stroke="${stroke}" stroke-width="1.2"/><path d="M28 0L28 34L0 50L0 84L28 100L56 84L56 50L28 34" fill="none" stroke="${stroke}" stroke-width="1.2"/></svg>`
        )}, ${isDark ? theme.pageBgDark : theme.pageBgLight}`,
        backgroundSize: '56px 100px, 100% 100%',
      }
    },
  },
  {
    id: 'isometric-cubes',
    name: '3D Cubes',
    getStyle: (isDark, theme) => {
      const stroke = isDark ? 'rgba(255,255,255,0.09)' : 'rgba(91,33,182,0.12)'
      return {
        backgroundImage: `${svgUri(
          `<svg xmlns="http://www.w3.org/2000/svg" width="60" height="52" viewBox="0 0 60 52"><path d="M30 0L60 15V45L30 60L0 45V15Z" fill="none" stroke="${stroke}" stroke-width="1"/><path d="M30 0V30M30 30L60 15M30 30L0 15" fill="none" stroke="${stroke}" stroke-width="1"/></svg>`
        )}, ${isDark ? theme.pageBgDark : theme.pageBgLight}`,
        backgroundSize: '60px 52px, 100% 100%',
      }
    },
  },
  {
    id: 'diagonal-lines',
    name: 'Diagonals',
    getStyle: (isDark, theme) => {
      const stripe = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(99,102,241,0.07)'
      return {
        backgroundImage: `repeating-linear-gradient(45deg, ${stripe}, ${stripe} 10px, transparent 10px, transparent 22px), ${isDark ? theme.pageBgDark : theme.pageBgLight}`,
      }
    },
  },
  {
    id: 'diamond-lattice',
    name: 'Diamond',
    getStyle: (isDark, theme) => {
      const stroke = isDark ? 'rgba(255,255,255,0.08)' : 'rgba(109,40,217,0.11)'
      return {
        backgroundImage: `${svgUri(
          `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="40"><path d="M20 0L40 20L20 40L0 20Z" fill="none" stroke="${stroke}" stroke-width="1"/></svg>`
        )}, ${isDark ? theme.pageBgDark : theme.pageBgLight}`,
        backgroundSize: '40px 40px, 100% 100%',
      }
    },
  },
  {
    id: 'circuit-board',
    name: 'Circuit',
    getStyle: (isDark) => {
      const stroke = isDark ? 'rgba(56,189,248,0.14)' : 'rgba(14,116,144,0.14)'
      return {
        backgroundColor: isDark ? '#06121e' : '#ecfeff',
        backgroundImage: `${svgUri(
          `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"><path d="M10 10h25l10 10h25M10 60h20l15-15h25M40 10v20" fill="none" stroke="${stroke}" stroke-width="1.3"/><circle cx="10" cy="10" r="2.5" fill="${stroke}"/><circle cx="70" cy="20" r="2.5" fill="${stroke}"/><circle cx="10" cy="60" r="2.5" fill="${stroke}"/></svg>`
        )}`,
        backgroundSize: '80px 80px',
      }
    },
  },
  {
    id: 'aurora-glow',
    name: 'Aurora',
    getStyle: (isDark) => ({
      backgroundColor: isDark ? '#090d1a' : '#eef2ff',
      backgroundImage: isDark
        ? 'radial-gradient(at 15% 20%, rgba(56,189,248,0.32) 0px, transparent 50%), radial-gradient(at 85% 25%, rgba(168,85,247,0.34) 0px, transparent 52%), radial-gradient(at 50% 88%, rgba(16,185,129,0.28) 0px, transparent 55%)'
        : 'radial-gradient(at 15% 20%, rgba(56,189,248,0.35) 0px, transparent 50%), radial-gradient(at 85% 25%, rgba(192,132,252,0.38) 0px, transparent 52%), radial-gradient(at 50% 88%, rgba(52,211,153,0.32) 0px, transparent 55%)',
    }),
  },
  {
    id: 'sunset-study',
    name: 'Sunset Sky',
    getStyle: (isDark) => ({
      backgroundImage: isDark
        ? 'linear-gradient(135deg, #271024 0%, #3b1728 45%, #1e1633 100%)'
        : 'linear-gradient(135deg, #fde68a 0%, #fbcfe8 48%, #c7d2fe 100%)',
    }),
  },
  {
    id: 'ocean-waves',
    name: 'Ocean Wave',
    getStyle: (isDark) => {
      const wave = isDark ? 'rgba(56,189,248,0.12)' : 'rgba(2,132,199,0.11)'
      return {
        backgroundColor: isDark ? '#071726' : '#e0f2fe',
        backgroundImage: `${svgUri(
          `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40" viewBox="0 0 120 40"><path d="M0 20 Q 30 5 60 20 T 120 20" fill="none" stroke="${wave}" stroke-width="2"/></svg>`
        )}`,
        backgroundSize: '120px 40px',
      }
    },
  },
  {
    id: 'cosmic-stars',
    name: 'Night Stars',
    getStyle: (isDark) => ({
      backgroundColor: isDark ? '#050816' : '#1e1b4b',
      backgroundImage: `radial-gradient(at 70% 20%, rgba(129,140,248,0.22), transparent 55%), ${svgUri(
        `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><circle cx="15" cy="20" r="1.2" fill="rgba(255,255,255,0.65)"/><circle cx="58" cy="42" r="0.9" fill="rgba(255,255,255,0.5)"/><circle cx="95" cy="18" r="1.4" fill="rgba(253,224,71,0.7)"/><circle cx="34" cy="88" r="1" fill="rgba(255,255,255,0.55)"/><circle cx="85" cy="94" r="1.3" fill="rgba(196,181,253,0.75)"/><circle cx="110" cy="64" r="0.8" fill="rgba(255,255,255,0.45)"/></svg>`
      )}`,
      backgroundSize: '100% 100%, 120px 120px',
    }),
  },
  {
    id: 'concentric-focus',
    name: 'Focus Rings',
    getStyle: (isDark, theme) => {
      const ring = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(99,102,241,0.09)'
      return {
        backgroundImage: `repeating-radial-gradient(circle at 50% 55%, transparent 0, transparent 36px, ${ring} 37px, transparent 38px), ${isDark ? theme.pageBgDark : theme.pageBgLight}`,
      }
    },
  },
  {
    id: 'pastel-mint',
    name: 'Mint Fresh',
    getStyle: (isDark) => ({
      backgroundImage: isDark
        ? 'linear-gradient(135deg, #06211a 0%, #0d2b26 50%, #081c24 100%)'
        : 'linear-gradient(135deg, #d1fae5 0%, #ecfdf5 50%, #cffafe 100%)',
    }),
  },
  {
    id: 'lavender-cloud',
    name: 'Soft Cloud',
    getStyle: (isDark) => ({
      backgroundColor: isDark ? '#141126' : '#f5f3ff',
      backgroundImage: isDark
        ? 'radial-gradient(circle at 20% 80%, rgba(139,92,246,0.28), transparent 45%), radial-gradient(circle at 80% 30%, rgba(236,72,153,0.18), transparent 45%)'
        : 'radial-gradient(circle at 20% 80%, rgba(167,139,250,0.35), transparent 45%), radial-gradient(circle at 80% 30%, rgba(244,114,182,0.22), transparent 45%)',
    }),
  },
  {
    id: 'parchment-cream',
    name: 'Warm Paper',
    getStyle: (isDark) => ({
      backgroundColor: isDark ? '#1c1917' : '#faf3e0',
      backgroundImage: isDark
        ? 'radial-gradient(circle at 50% 40%, rgba(217,119,6,0.12), transparent 65%)'
        : 'radial-gradient(circle at 50% 40%, rgba(251,191,36,0.18), transparent 65%)',
    }),
  },
  {
    id: 'bokeh-studio',
    name: 'Studio Bokeh',
    getStyle: (isDark, theme) => ({
      backgroundColor: isDark ? '#0f1021' : '#f3efff',
      backgroundImage: `radial-gradient(circle at 12% 28%, ${isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.7)'} 0 42px, transparent 43px), radial-gradient(circle at 88% 76%, ${isDark ? 'rgba(255,255,255,0.07)' : 'rgba(255,255,255,0.65)'} 0 64px, transparent 65px), radial-gradient(circle at 76% 24%, ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.55)'} 0 34px, transparent 35px), ${isDark ? theme.pageBgDark : theme.pageBgLight}`,
    }),
  },
]

interface ExamPlatformPlayerProps {
  title: string
  brandTitle?: string
  examLabel?: string
  subject?: string
  topic?: string
  tag?: string
  questionType?: string
  subtitle?: string
  userName?: string
  durationMinutes?: number
  questions: ExamPlatformQuestion[]
  onExit: () => void
  exitLabel?: string
  storageKey?: string
}

export function ExamPlatformPlayer({
  title,
  brandTitle = 'GenZ Career Wing',
  examLabel,
  subject,
  topic,
  tag,
  questionType,
  subtitle,
  userName = 'Faculty',
  questions,
  onExit,
  exitLabel = 'Exit',
  storageKey,
}: ExamPlatformPlayerProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [subjectiveAnswers, setSubjectiveAnswers] = useState<Record<number, string>>({})
  const [revealAnswer, setRevealAnswer] = useState(false)
  const [showAnswerMap, setShowAnswerMap] = useState<Record<number, boolean>>({})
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

  // Restore active question & answers from sessionStorage so refresh stays on the exact test progress
  useEffect(() => {
    if (!storageKey) return
    try {
      const saved = sessionStorage.getItem(storageKey)
      if (saved) {
        const parsed = JSON.parse(saved)
        if (typeof parsed.currentQuestionIndex === 'number' && parsed.currentQuestionIndex >= 0 && parsed.currentQuestionIndex < questions.length) {
          setCurrentQuestionIndex(parsed.currentQuestionIndex)
        }
        if (parsed.answers && typeof parsed.answers === 'object') setAnswers(parsed.answers)
        if (parsed.subjectiveAnswers && typeof parsed.subjectiveAnswers === 'object') setSubjectiveAnswers(parsed.subjectiveAnswers)
        if (parsed.showAnswerMap && typeof parsed.showAnswerMap === 'object') setShowAnswerMap(parsed.showAnswerMap)
        if (typeof parsed.revealAnswer === 'boolean') setRevealAnswer(parsed.revealAnswer)
        if (typeof parsed.isFinished === 'boolean') setIsFinished(parsed.isFinished)
      }
    } catch {
      // Ignore corrupt sessionStorage
    } finally {
      setHydratedStorageKey(storageKey)
    }
  }, [storageKey, questions.length])

  useEffect(() => {
    if (!storageKey || hydratedStorageKey !== storageKey) return
    try {
      sessionStorage.setItem(
        storageKey,
        JSON.stringify({
          currentQuestionIndex,
          answers,
          subjectiveAnswers,
          showAnswerMap,
          revealAnswer,
          isFinished,
        })
      )
    } catch {
      // Ignore storage errors
    }
  }, [storageKey, hydratedStorageKey, currentQuestionIndex, answers, subjectiveAnswers, showAnswerMap, revealAnswer, isFinished])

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
    onExit()
  }

  const handleReset = () => {
    setAnswers({})
    setSubjectiveAnswers({})
    setShowAnswerMap({})
    setCurrentQuestionIndex(0)
    setRevealAnswer(false)
    setIsFinished(false)
    if (storageKey) {
      try {
        sessionStorage.removeItem(storageKey)
      } catch {
        // Ignore storage errors
      }
    }
  }

  const handleClearOption = () => {
    setAnswers((prev) => {
      const next = { ...prev }
      delete next[currentQuestionIndex]
      return next
    })
    setSubjectiveAnswers((prev) => {
      const next = { ...prev }
      delete next[currentQuestionIndex]
      return next
    })
    setShowAnswerMap((prev) => ({ ...prev, [currentQuestionIndex]: false }))
  }

  const handleToggleQuestionAnswer = () => {
    setShowAnswerMap((prev) => ({
      ...prev,
      [currentQuestionIndex]: !prev[currentQuestionIndex],
    }))
  }

  if (!questions.length) {
    return (
      <div
        className="fixed inset-0 z-50 flex flex-col items-center justify-center p-6 text-center"
        style={{ background: isDark ? activeTheme.pageBgDark : activeTheme.pageBgLight }}
      >
        <p className="text-lg font-semibold text-slate-800 dark:text-slate-100 mb-4">
          No questions found in this practice set.
        </p>
        <Button
          onClick={handleExitClick}
          style={{ backgroundColor: activeTheme.accent }}
          className="text-white"
        >
          {exitLabel}
        </Button>
      </div>
    )
  }

  const currentQuestion = questions[currentQuestionIndex]
  const totalQuestions = questions.length
  const progressPercent = Math.round(((currentQuestionIndex + 1) / totalQuestions) * 100)
  const isCurrentSubjective =
    currentQuestion.type === 'subjective' ||
    !currentQuestion.options ||
    currentQuestion.options.length === 0

  const mcqQuestions = questions.filter((q) => q.type !== 'subjective' && q.options && q.options.length > 0)
  const mcqCount = mcqQuestions.length
  const correctCount = questions.reduce(
    (acc, q, idx) =>
      q.type !== 'subjective' && q.options?.length && answers[idx] === q.correctAnswer ? acc + 1 : acc,
    0
  )
  const attemptedCount = Object.keys(answers).length + Object.keys(subjectiveAnswers).filter((k) => subjectiveAnswers[Number(k)]?.trim()).length
  const mcqAttemptedCount = questions.reduce(
    (acc, q, idx) =>
      q.type !== 'subjective' && q.options?.length && answers[idx] !== undefined ? acc + 1 : acc,
    0
  )
  const wrongCount = Math.max(0, mcqAttemptedCount - correctCount)
  const accuracy = mcqCount > 0 ? Math.round((correctCount / mcqCount) * 100) : 0

  const headerPrimaryLabel = examLabel || subtitle || title
  const headerTopic = topic || (!subject && title !== headerPrimaryLabel ? title : '')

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

      {/* TOP THEMED HEADER BANNER */}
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
                {brandTitle}
              </h1>
              <div className="flex flex-wrap items-center gap-x-1.5 sm:gap-x-2 gap-y-0.5 text-[11px] sm:text-sm text-white/90 mt-0.5 font-medium">
                {headerPrimaryLabel && <span className="truncate max-w-full">{headerPrimaryLabel}</span>}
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
                {tag && (
                  <span className="px-2 py-0.5 rounded-full bg-white/15 border border-white/25 text-[10px] sm:text-[11px] font-semibold text-white">
                    {tag}
                  </span>
                )}
                {questionType && (
                  <span className="px-2 py-0.5 rounded-full bg-white/10 border border-white/20 text-[10px] sm:text-[11px] font-medium text-white/90">
                    {questionType}
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Right: Card Size (- / +), Dark Mode, 20-Color Picker, Teacher Profile, Exit */}
          <div className="flex flex-wrap items-center justify-between sm:justify-end gap-1 sm:gap-3 relative w-full sm:w-auto pt-1.5 sm:pt-0 border-t border-white/15 sm:border-t-0">
            {/* - and + Card Size Controls */}
            <div className="flex items-center gap-0.5 sm:gap-1 bg-white/10 border border-white/20 rounded-lg sm:rounded-xl px-1 sm:px-1.5 py-0.5 sm:py-1 shrink-0">
              <button
                type="button"
                onClick={() => setCardScale((s) => Math.max(0.7, +(s - 0.05).toFixed(2)))}
                disabled={cardScale <= 0.7}
                title="Decrease MCQ card size"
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
                title="Increase MCQ card size"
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
                title="Change Platform Color (20 themes)"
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
                          Exam Wallpaper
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
                    {userName ? userName.charAt(0).toUpperCase() : 'T'}
                  </span>
                </div>
                <div className="leading-tight hidden sm:block">
                  <div className="text-xs text-white/75 font-medium">Teacher:</div>
                  <div className="text-sm sm:text-base font-bold text-white flex items-center gap-1.5">
                    <span className="truncate max-w-[130px] sm:max-w-[170px]">{userName}</span>
                    <ChevronDown className="w-4 h-4 text-white/80" />
                  </div>
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-white/80 sm:hidden" />
              </button>

              <button
                type="button"
                onClick={handleExitClick}
                title={exitLabel}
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
                title="Collapse Top Bar (Show only MCQ Card)"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center text-white transition-colors cursor-pointer shrink-0"
              >
                <ChevronUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 sm:w-60 max-w-[calc(100vw-1.5rem)] bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 rounded-xl shadow-xl border border-slate-200 dark:border-slate-800 py-2 z-50">
                  <button
                    type="button"
                    onClick={() => {
                      setRevealAnswer((p) => !p)
                      setMenuOpen(false)
                    }}
                    className="w-full px-4 py-2.5 text-left text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 cursor-pointer"
                  >
                    {revealAnswer ? (
                      <EyeOff className="w-4 h-4" style={{ color: activeTheme.accent }} />
                    ) : (
                      <Eye className="w-4 h-4" style={{ color: activeTheme.accent }} />
                    )}
                    {revealAnswer ? 'Hide Answer Key' : 'Show Answer Key'}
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
                    {paletteOpen ? 'Hide Question Navigator' : 'Jump to Question'}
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
                    Reset Session
                  </button>
                  <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
                  <button
                    type="button"
                    onClick={handleExitClick}
                    className="w-full px-4 py-2.5 text-left text-sm font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 flex items-center gap-2.5 cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    {exitLabel}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      )}

      {/* MAIN CENTERED CONTENT */}
      <main className="relative z-10 flex-1 min-h-0 flex flex-col items-center justify-center px-3 sm:px-6 py-3 sm:py-4 overflow-hidden">
        {isFinished ? (
          <div className="w-full max-w-[1440px] flex-1 max-h-full flex flex-col bg-white dark:bg-slate-900 rounded-[24px] shadow-[0_20px_60px_rgba(15,23,42,0.12)] border border-slate-200/80 dark:border-slate-800 p-5 sm:p-7 space-y-4 overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-5 shrink-0">
              <div>
                <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
                  Lecture Practice Summary
                </h2>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                  Completed all {totalQuestions} questions
                </p>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={handleReset}
                  style={{ borderColor: activeTheme.accent, color: isDark ? activeTheme.softTextDark : activeTheme.accent }}
                  className="gap-2"
                >
                  <RotateCcw className="w-4 h-4" /> Practice Again
                </Button>
                <Button
                  onClick={handleExitClick}
                  style={{ backgroundColor: activeTheme.accent }}
                  className="text-white hover:opacity-90"
                >
                  {exitLabel}
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 shrink-0">
              <div
                className="p-4 rounded-2xl border border-slate-200/60 dark:border-slate-800"
                style={{ backgroundColor: isDark ? activeTheme.softBgDark : activeTheme.softBgLight }}
              >
                <p
                  className="text-xs font-semibold uppercase"
                  style={{ color: isDark ? activeTheme.softTextDark : activeTheme.softTextLight }}
                >
                  {mcqCount > 0 ? 'MCQ Score' : 'Attempted'}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
                  {mcqCount > 0 ? `${correctCount} / ${mcqCount}` : `${attemptedCount} / ${totalQuestions}`}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-100 dark:border-emerald-800/40">
                <p className="text-xs font-semibold uppercase text-emerald-700 dark:text-emerald-300">Correct</p>
                <p className="text-2xl font-extrabold text-emerald-700 dark:text-emerald-300 mt-1">{correctCount}</p>
              </div>
              <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-800/40">
                <p className="text-xs font-semibold uppercase text-red-700 dark:text-red-300">Incorrect</p>
                <p className="text-2xl font-extrabold text-red-700 dark:text-red-300 mt-1">{wrongCount}</p>
              </div>
              <div className="p-4 rounded-2xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Accuracy</p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{accuracy}%</p>
              </div>
            </div>

            <div className="space-y-4 flex-1 min-h-0 overflow-y-auto pr-1">
              {questions.map((q, qIdx) => {
                const isSubj = q.type === 'subjective' || !q.options || q.options.length === 0
                const userAns = answers[qIdx]
                const isCorrect = !isSubj && userAns === q.correctAnswer
                return (
                  <div
                    key={qIdx}
                    className="rounded-2xl p-5 border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50"
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        <span className="mr-2" style={{ color: isDark ? activeTheme.softTextDark : activeTheme.accent }}>
                          Q{qIdx + 1}.
                        </span>
                        {q.question}
                      </p>
                      {isSubj ? (
                        <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 shrink-0 font-semibold">
                          Subjective
                        </span>
                      ) : userAns === undefined ? (
                        <span className="text-xs px-2.5 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 shrink-0">
                          Skipped
                        </span>
                      ) : isCorrect ? (
                        <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 shrink-0 font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Correct
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-red-100 text-red-700 shrink-0 font-semibold">
                          <XCircle className="w-3.5 h-3.5" /> Incorrect
                        </span>
                      )}
                    </div>
                    {isSubj ? (
                      <div className="space-y-2 text-sm">
                        {subjectiveAnswers[qIdx]?.trim() && (
                          <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300">
                            <span className="font-semibold block text-xs uppercase text-slate-400 mb-1">Your Answer:</span>
                            {subjectiveAnswers[qIdx]}
                          </div>
                        )}
                        <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
                          <span className="font-semibold block text-xs uppercase text-emerald-700 dark:text-emerald-400 mb-1">Model Answer:</span>
                          {q.modelAnswer || 'Discuss key points during lecture.'}
                        </div>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {q.options.map((opt, optIdx) => {
                          const isRightOpt = optIdx === q.correctAnswer
                          const isUserOpt = optIdx === userAns
                          return (
                            <div
                              key={optIdx}
                              className={`px-3.5 py-2 rounded-xl border text-sm flex items-center gap-2 ${
                                isRightOpt
                                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-900 dark:text-emerald-200 font-medium'
                                  : isUserOpt
                                    ? 'border-red-400 bg-red-50 dark:bg-red-900/20 text-red-900 dark:text-red-200'
                                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400'
                              }`}
                            >
                              <span className="font-bold">{String.fromCharCode(65 + optIdx)}.</span>
                              <span>{opt}</span>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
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
            {/* TOP STRIP: Total Questions + Progress Bar */}
            <div
              className="rounded-xl sm:rounded-2xl px-3 sm:px-4 py-2 sm:py-2.5 flex flex-row items-center justify-between gap-3 shrink-0 transition-colors duration-300"
              style={{ backgroundColor: isDark ? activeTheme.softBgDark : activeTheme.softBgLight }}
            >
              <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
                <div
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full text-white flex items-center justify-center font-extrabold text-base sm:text-lg shadow-sm shrink-0"
                  style={{ backgroundColor: activeTheme.accent }}
                >
                  ?
                </div>
                <div>
                  <div className="text-[11px] sm:text-xs font-medium text-slate-500 dark:text-slate-400">
                    Total Questions
                  </div>
                  <div className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    {totalQuestions}
                  </div>
                </div>
              </div>

              <div className="hidden sm:block h-8 w-px bg-slate-300/60 dark:bg-slate-700" />

              <div className="flex-1 sm:max-w-sm min-w-0">
                <div className="flex items-center justify-between text-xs sm:text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  <span>
                    Question {currentQuestionIndex + 1} of {totalQuestions}
                  </span>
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

            {/* Optional Quick Question Jump Bar (toggled from Teacher menu) */}
            {paletteOpen && (
              <div
                className="mt-3 p-2.5 rounded-2xl border border-slate-200/70 dark:border-slate-700 flex flex-wrap gap-1.5 shrink-0"
                style={{ backgroundColor: isDark ? activeTheme.softBgDark : activeTheme.softBgLight }}
              >
                {questions.map((_, idx) => {
                  const isAttempted =
                    answers[idx] !== undefined || !!subjectiveAnswers[idx]?.trim()
                  const isCurrent = idx === currentQuestionIndex
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentQuestionIndex(idx)}
                      style={
                        isCurrent
                          ? { backgroundColor: activeTheme.accent, color: '#ffffff' }
                          : undefined
                      }
                      className={`w-8 h-8 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                        isCurrent
                          ? 'ring-2 ring-offset-1 ring-slate-300 dark:ring-slate-600'
                          : isAttempted
                            ? 'bg-emerald-500 text-white'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  )
                })}
              </div>
            )}

            {/* QUESTION & OPTIONS OR SUBJECTIVE ANSWER (fits cleanly in viewport without outer scroll) */}
            <div className="flex-1 min-h-0 flex flex-col justify-center overflow-y-auto py-1">
              <div className="flex flex-wrap items-center gap-2.5 mt-3 mb-3">
                <span
                  className="text-xs font-bold uppercase tracking-wide px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: isDark ? activeTheme.softBgDark : activeTheme.softBgLight,
                    color: isDark ? activeTheme.softTextDark : activeTheme.softTextLight,
                  }}
                >
                  {isCurrentSubjective ? 'Subjective' : 'MCQ'}
                </span>
              </div>

              <h2 className="text-base sm:text-xl md:text-2xl font-bold text-slate-900 dark:text-white mb-3 sm:mb-4 leading-snug break-words">
                {currentQuestion.question}
              </h2>

              {isCurrentSubjective ? (
                <div className="space-y-3">
                  <textarea
                    rows={4}
                    value={subjectiveAnswers[currentQuestionIndex] || ''}
                    onChange={(e) =>
                      setSubjectiveAnswers((prev) => ({
                        ...prev,
                        [currentQuestionIndex]: e.target.value,
                      }))
                    }
                    placeholder="Write or outline your subjective answer / steps here..."
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-3 sm:px-4 py-2.5 sm:py-3 text-sm sm:text-base text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                  />

                  {(!!showAnswerMap[currentQuestionIndex] || revealAnswer) && (
                    <div className="rounded-xl border border-emerald-500 bg-emerald-50/90 dark:bg-emerald-900/25 p-3.5 sm:p-4 text-emerald-950 dark:text-emerald-100">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-400 mb-1.5">
                        <CheckCircle2 className="w-4 h-4" /> Model Answer
                      </div>
                      <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line">
                        {currentQuestion.modelAnswer || 'Explain the core concept and solution steps during the lecture.'}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
              /* OPTIONS A, B, C, D */
              <div className="space-y-2 sm:space-y-2.5">
                {currentQuestion.options.map((opt, idx) => {
                  const selectedIdx = answers[currentQuestionIndex]
                  const hasAnswered = selectedIdx !== undefined
                  const isSelected = selectedIdx === idx
                  const isCorrectOpt = idx === currentQuestion.correctAnswer
                  const shouldShowFeedback =
                    hasAnswered || !!showAnswerMap[currentQuestionIndex] || revealAnswer

                  let rowStyle =
                    'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  let radioStyle = 'border-slate-400 dark:border-slate-500 bg-white dark:bg-slate-900'

                  if (shouldShowFeedback) {
                    if (isCorrectOpt) {
                      rowStyle =
                        'border-emerald-500 bg-emerald-50/90 dark:bg-emerald-900/25 text-emerald-950 dark:text-emerald-100 ring-1 ring-emerald-500'
                      radioStyle = 'border-emerald-600 bg-emerald-600'
                    } else if (isSelected) {
                      rowStyle =
                        'border-red-500 bg-red-50/90 dark:bg-red-900/25 text-red-950 dark:text-red-100 ring-1 ring-red-500'
                      radioStyle = 'border-red-600 bg-red-600'
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentQuestionIndex]: idx }))
                      }
                      className={`w-full text-left px-3.5 sm:px-5 py-2.5 sm:py-3 rounded-xl border transition-all flex items-center justify-between gap-2.5 sm:gap-3 cursor-pointer ${rowStyle}`}
                    >
                      <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                        <span
                          className={`w-4 h-4 sm:w-5 sm:h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${radioStyle}`}
                        >
                          {(isSelected || (shouldShowFeedback && isCorrectOpt)) && (
                            <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-white" />
                          )}
                        </span>
                        <span className="text-sm sm:text-base md:text-lg text-slate-800 dark:text-slate-100 break-words">
                          <span className="font-bold mr-1.5">{String.fromCharCode(65 + idx)}.</span>
                          {opt}
                        </span>
                      </div>

                      {shouldShowFeedback && isCorrectOpt && (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      )}
                      {shouldShowFeedback && isSelected && !isCorrectOpt && (
                        <XCircle className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />
                      )}
                    </button>
                  )
                })}
              </div>
              )}
            </div>

            {/* FOOTER BUTTONS: < Previous, Clear, Answer ... Next > */}
            <div className="mt-3 sm:mt-4 pt-2 flex flex-wrap items-center justify-between gap-2 sm:gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2.5">
                <button
                  type="button"
                  onClick={() => setCurrentQuestionIndex((p) => Math.max(0, p - 1))}
                  disabled={currentQuestionIndex === 0}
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
                  onClick={handleClearOption}
                  disabled={
                    answers[currentQuestionIndex] === undefined &&
                    !subjectiveAnswers[currentQuestionIndex]?.trim() &&
                    !showAnswerMap[currentQuestionIndex]
                  }
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold text-xs sm:text-base transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Eraser className="w-4 h-4" />
                  Clear
                </button>

                <button
                  type="button"
                  onClick={handleToggleQuestionAnswer}
                  className={`inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl font-semibold text-xs sm:text-base transition-colors cursor-pointer ${
                    showAnswerMap[currentQuestionIndex] || revealAnswer
                      ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200'
                      : 'bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-900/20 dark:border-amber-800 dark:text-amber-300'
                  }`}
                >
                  {showAnswerMap[currentQuestionIndex] || revealAnswer ? (
                    <>
                      <EyeOff className="w-4 h-4" /> Hide Answer
                    </>
                  ) : (
                    <>
                      <Eye className="w-4 h-4" /> Answer
                    </>
                  )}
                </button>
              </div>

              {currentQuestionIndex === totalQuestions - 1 ? (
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
                  onClick={() => setCurrentQuestionIndex((p) => Math.min(totalQuestions - 1, p + 1))}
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
