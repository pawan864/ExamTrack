import Link from 'next/link'
import { ArrowLeft, Users, Globe, BookOpen, ShieldCheck, Rocket } from 'lucide-react'

export default async function AboutPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>
}) {
  const { slug } = await params
  const section = slug?.[0] || 'company'

  const isTeam = section === 'team'
  const isLocations = section === 'locations'

  return (
    <div className="min-h-screen bg-[#fcfaf5] dark:bg-[#020817] text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 font-black text-xl">
          <BookOpen className="w-6 h-6 text-[#0f766e]" />
          <span>ExamTrack</span>
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#0f766e]"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-20 space-y-10">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-[#0f766e] dark:text-teal-400 text-xs font-bold uppercase tracking-widest">
            {isTeam ? 'Leadership' : isLocations ? 'Global Footprint' : 'About Us'}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            {isTeam
              ? 'Leadership & Engineering Team'
              : isLocations
                ? 'Global Offices & Remote Hubs'
                : 'Built for Academic & Enterprise Scale'}
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            {isTeam
              ? 'ExamTrack is engineered by educators, assessment architects, and AI systems specialists dedicated to reliable high-stakes testing.'
              : isLocations
                ? 'Supporting institutions across India, Europe, and North America with low-latency infrastructure and 24/7 academic operations.'
                : 'One unified platform combining LMS delivery, placement sync, AI exam creation, proctoring, and skill analytics.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <Users className="w-7 h-7 text-[#0f766e]" />
            <h3 className="font-bold text-lg">Genz Career Wing & LMS</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Interactive cohorts, lecture content creation, and structured progress tracking.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <Globe className="w-7 h-7 text-indigo-500" />
            <h3 className="font-bold text-lg">Distributed Infrastructure</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Engineered for reliable assessments across desktop and Android browsers worldwide.
            </p>
          </div>
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <ShieldCheck className="w-7 h-7 text-emerald-500" />
            <h3 className="font-bold text-lg">Enterprise Security</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Role-isolated Student, Faculty, and Admin portals with strict environment verification.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/register"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#0f766e] hover:bg-[#0d9488] text-white font-semibold text-sm transition-colors"
          >
            <Rocket className="w-4 h-4" /> Get Started
          </Link>
          <Link
            href="/contact/sales"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-slate-300 dark:border-slate-700 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Contact Sales
          </Link>
        </div>
      </main>
    </div>
  )
}
