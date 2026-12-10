import type { CSSProperties } from 'react'

export interface PlatformTheme {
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

export const PLATFORM_THEMES: PlatformTheme[] = [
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

export interface PlatformWallpaper {
  id: string
  name: string
  getStyle: (isDark: boolean, theme: PlatformTheme) => CSSProperties
}

const svgUri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

export const PLATFORM_WALLPAPERS: PlatformWallpaper[] = [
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
