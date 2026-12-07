import Link from 'next/link'
import { ArrowLeft, Headset, MessageCircle, Handshake, BookOpen, Mail } from 'lucide-react'

export default async function ContactPage({
  params,
}: {
  params: Promise<{ slug?: string[] }>
}) {
  const { slug } = await params
  const section = slug?.[0] || 'general'

  const isSales = section === 'sales'
  const isSupport = section === 'support'
  const isPartners = section === 'partners'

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

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 py-12 sm:py-20 space-y-10">
        <div className="space-y-4">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-[#0f766e] dark:text-teal-400 text-xs font-bold uppercase tracking-widest">
            {isSales
              ? 'Sales & Enterprise'
              : isSupport
                ? 'Support Helpdesk'
                : isPartners
                  ? 'Partner Network'
                  : 'Contact Us'}
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
            {isSales
              ? 'Talk to Our Enterprise Team'
              : isSupport
                ? 'ExamTrack Support Helpdesk'
                : isPartners
                  ? 'Become a Technology Partner'
                  : 'Get in Touch with ExamTrack'}
          </h1>
          <p className="text-slate-600 dark:text-slate-300 text-base sm:text-lg max-w-2xl leading-relaxed">
            {isSales
              ? 'Deploy ExamTrack across your institution, university, or training cohort with custom onboarding and dedicated capacity.'
              : isSupport
                ? 'Need assistance with assessments, faculty onboarding, or student portals? Reach our engineering support team directly.'
                : isPartners
                  ? 'Collaborate with CareerSync, SkillServe, and ExamTrack to connect academia and industry hiring.'
                  : 'Reach our sales, support, or partnerships team directly.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            href="/contact/sales"
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0f766e] transition-colors space-y-2.5"
          >
            <Headset className="w-7 h-7 text-[#0f766e]" />
            <h3 className="font-bold text-lg">Sales & Enterprise</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Custom campus licensing and institutional demos.
            </p>
          </Link>

          <Link
            href="/contact/support"
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0f766e] transition-colors space-y-2.5"
          >
            <MessageCircle className="w-7 h-7 text-amber-500" />
            <h3 className="font-bold text-lg">Support Helpdesk</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              24/7 technical support for students & faculty.
            </p>
          </Link>

          <Link
            href="/contact/partners"
            className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#0f766e] transition-colors space-y-2.5"
          >
            <Handshake className="w-7 h-7 text-rose-500" />
            <h3 className="font-bold text-lg">Partnerships</h3>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Academia-industry placement and LMS integrations.
            </p>
          </Link>
        </div>

        <div className="p-6 sm:p-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-teal-500/10 flex items-center justify-center shrink-0">
              <Mail className="w-6 h-6 text-[#0f766e]" />
            </div>
            <div>
              <div className="font-bold text-lg">Ready to access your portal?</div>
              <div className="text-sm text-slate-600 dark:text-slate-400">
                Sign in or create a student account in under a minute.
              </div>
            </div>
          </div>
          <div className="flex gap-3">
            <Link
              href="/login"
              className="px-5 py-2.5 rounded-full border border-slate-300 dark:border-slate-700 font-semibold text-sm"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="px-5 py-2.5 rounded-full bg-[#0f766e] hover:bg-[#0d9488] text-white font-semibold text-sm"
            >
              Register
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}
