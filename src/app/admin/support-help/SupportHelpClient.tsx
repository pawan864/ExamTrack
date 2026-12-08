'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  CheckCircle2,
  Clock,
  GraduationCap,
  Users,
  Search,
  Send,
  ShieldCheck,
  Loader2,
  UserCog,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { resolveAssistanceQuery } from '@/app/actions/assistance'
import { updateUrlQuery } from '@/lib/url-state'

export interface AssistanceItem {
  _id: string
  ticketCode: string
  role: 'student' | 'faculty'
  name: string
  identifier: string
  query: string
  status: 'Pending' | 'Resolved'
  resolution: string
  resolvedBy: string
  resolvedAt: string | null
  createdAt: string
}

export default function SupportHelpClient({
  initialQueries,
  initialTab = 'student',
}: {
  initialQueries: AssistanceItem[]
  initialTab?: 'student' | 'faculty'
}) {
  const [queries, setQueries] = useState<AssistanceItem[]>(initialQueries)
  const [activeTab, setActiveTab] = useState<'student' | 'faculty'>(initialTab)
  const [search, setSearch] = useState('')
  const [draftResolutions, setDraftResolutions] = useState<Record<string, string>>({})
  const [savingCode, setSavingCode] = useState<string | null>(null)
  const [editingCode, setEditingCode] = useState<string | null>(null)

  const switchTab = (tab: 'student' | 'faculty') => {
    setActiveTab(tab)
    updateUrlQuery({ tab: tab === 'student' ? null : tab })
  }

  const studentQueries = queries.filter((q) => q.role === 'student')
  const facultyQueries = queries.filter((q) => q.role === 'faculty')

  const studentPending = studentQueries.filter((q) => q.status === 'Pending').length
  const facultyPending = facultyQueries.filter((q) => q.status === 'Pending').length

  const activeList = (activeTab === 'student' ? studentQueries : facultyQueries).filter((item) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      item.ticketCode.includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.identifier.toLowerCase().includes(q) ||
      item.query.toLowerCase().includes(q)
    )
  })

  const handleSendResolution = async (ticketCode: string) => {
    const text = (draftResolutions[ticketCode] ?? '').trim()
    if (text.length < 3) {
      alert('Please write a clear resolution message (at least 3 characters).')
      return
    }

    setSavingCode(ticketCode)
    const res = await resolveAssistanceQuery(ticketCode, text)
    setSavingCode(null)

    if (res.error || !res.item) {
      alert(res.error || 'Failed to save resolution.')
      return
    }

    setQueries((prev) =>
      prev.map((q) =>
        q.ticketCode === ticketCode
          ? {
              ...q,
              status: 'Resolved',
              resolution: res.item.resolution,
              resolvedBy: res.item.resolvedBy || 'Administrator',
              resolvedAt: res.item.resolvedAt || new Date().toISOString(),
            }
          : q
      )
    )
    setEditingCode(null)
  }

  return (
    <div className="space-y-6">
      {/* Summary & Role Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl w-full sm:w-fit">
          <button
            type="button"
            onClick={() => switchTab('student')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'student'
                ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Student Queries ({studentQueries.length})</span>
            {studentPending > 0 && (
              <span className="px-2 py-0.5 text-[11px] rounded-full bg-amber-100 text-amber-800 font-bold">
                {studentPending} pending
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => switchTab('faculty')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 cursor-pointer ${
              activeTab === 'faculty'
                ? 'bg-white dark:bg-slate-900 text-emerald-600 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <GraduationCap className="w-4 h-4" />
            <span>Faculty Queries ({facultyQueries.length})</span>
            {facultyPending > 0 && (
              <span className="px-2 py-0.5 text-[11px] rounded-full bg-amber-100 text-amber-800 font-bold">
                {facultyPending} pending
              </span>
            )}
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search 5-digit ID, name, or email..."
            className="pl-9 bg-white dark:bg-slate-900"
          />
        </div>
      </div>

      {/* Query Cards */}
      {activeList.length === 0 ? (
        <div className="p-12 text-center bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-500">
          No {activeTab} assistance queries found.
        </div>
      ) : (
        <div className="space-y-4">
          {activeList.map((item) => {
            const isResolved = item.status === 'Resolved'
            const isEditing = editingCode === item.ticketCode
            const showForm = !isResolved || isEditing

            return (
              <div
                key={item._id}
                className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-5 sm:p-6 shadow-xs space-y-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-sm font-black px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800/60">
                        ID #{item.ticketCode}
                      </span>
                      <span
                        className={`text-xs font-bold uppercase px-2.5 py-1 rounded-full ${
                          item.role === 'student'
                            ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300'
                            : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                        }`}
                      >
                        {item.role}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full ${
                          isResolved
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300'
                        }`}
                      >
                        {isResolved ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {item.status}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 dark:text-white pt-1">
                      {item.name}
                      <span className="ml-2 text-xs font-medium text-slate-500 font-mono">
                        ({item.identifier})
                      </span>
                    </h3>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <Link
                      href={`/admin/users?role=${item.role}&search=${encodeURIComponent(item.identifier)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-50 dark:hover:bg-indigo-950/40 transition-colors"
                    >
                      <UserCog className="w-3.5 h-3.5" />
                      Manage Profile
                    </Link>
                    <span className="text-xs text-slate-400">
                      {new Date(item.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Submitted Query
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                    {item.query}
                  </p>
                </div>

                {isResolved && !isEditing && (
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                        <ShieldCheck className="w-4 h-4" /> Resolution Sent to #{item.ticketCode}
                      </div>
                      <p className="text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap">
                        {item.resolution}
                      </p>
                      {item.resolvedAt && (
                        <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80">
                          Updated {new Date(item.resolvedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setDraftResolutions((prev) => ({
                          ...prev,
                          [item.ticketCode]: item.resolution,
                        }))
                        setEditingCode(item.ticketCode)
                      }}
                      className="shrink-0"
                    >
                      Edit Resolution
                    </Button>
                  </div>
                )}

                {showForm && (
                  <div className="space-y-2.5 pt-1">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                      Send Resolution for Ticket #{item.ticketCode}
                    </label>
                    <textarea
                      rows={2}
                      value={draftResolutions[item.ticketCode] ?? ''}
                      onChange={(e) =>
                        setDraftResolutions((prev) => ({
                          ...prev,
                          [item.ticketCode]: e.target.value,
                        }))
                      }
                      placeholder="Write your resolution or account recovery details for the user..."
                      className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                    />
                    <div className="flex justify-end gap-2">
                      {isEditing && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setEditingCode(null)}
                        >
                          Cancel
                        </Button>
                      )}
                      <Button
                        type="button"
                        size="sm"
                        disabled={savingCode === item.ticketCode}
                        onClick={() => handleSendResolution(item.ticketCode)}
                        className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5"
                      >
                        {savingCode === item.ticketCode ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Send className="w-4 h-4" />
                        )}
                        {savingCode === item.ticketCode ? 'Sending...' : 'Send Resolution'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
