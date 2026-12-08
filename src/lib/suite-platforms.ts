export interface SuitePlatform {
  id: string
  name: string
  category: string
  tagline: string
  href: string | null
  comingSoon?: boolean
  accentText: string
  accentBg: string
  badgeBg: string
  badgeBorder: string
}

export const SUITE_PLATFORMS: SuitePlatform[] = [
  {
    id: 'gcw',
    name: 'Genz Career Wing',
    category: 'LMS Portal',
    tagline: 'Structured courses, lectures & career tracks',
    href: 'https://gcw-lms.vercel.app/',
    accentText: 'text-emerald-600 dark:text-emerald-400',
    accentBg: 'bg-emerald-50 dark:bg-emerald-950/60',
    badgeBg: 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300',
    badgeBorder: 'border-emerald-200 dark:border-emerald-800/60',
  },
  {
    id: 'careersync',
    name: 'CareerSync',
    category: 'Collaboration & Placement',
    tagline: 'Campus hiring drives & academia-industry sync',
    href: 'https://careersync-delta.vercel.app/',
    accentText: 'text-indigo-600 dark:text-indigo-400',
    accentBg: 'bg-indigo-50 dark:bg-indigo-950/60',
    badgeBg: 'bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300',
    badgeBorder: 'border-indigo-200 dark:border-indigo-800/60',
  },
  {
    id: 'examtrack',
    name: 'Exam Track',
    category: 'Examination System',
    tagline: 'AI question authoring & proctored assessments',
    href: 'https://exam-track-nine.vercel.app/',
    accentText: 'text-rose-600 dark:text-rose-400',
    accentBg: 'bg-rose-50 dark:bg-rose-950/60',
    badgeBg: 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300',
    badgeBorder: 'border-rose-200 dark:border-rose-800/60',
  },
  {
    id: 'findwise',
    name: 'Findwise',
    category: 'AI Equity Research Agent',
    tagline: 'Automated financial filings & equity intelligence',
    href: 'https://findwise-desk.vercel.app/login',
    accentText: 'text-blue-600 dark:text-blue-400',
    accentBg: 'bg-blue-50 dark:bg-blue-950/60',
    badgeBg: 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300',
    badgeBorder: 'border-blue-200 dark:border-blue-800/60',
  },
  {
    id: 'skillserve',
    name: 'SkillServe',
    category: 'Skill & Employment Portal',
    tagline: 'Skill matrix & verified talent matching',
    href: null,
    comingSoon: true,
    accentText: 'text-amber-600 dark:text-amber-400',
    accentBg: 'bg-amber-50 dark:bg-amber-950/60',
    badgeBg: 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300',
    badgeBorder: 'border-amber-200 dark:border-amber-800/60',
  },
]
