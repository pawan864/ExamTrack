"use client"

import { useActionState, useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Clock,
  Copy,
  Check,
  LifeBuoy,
  Search,
  Send,
  AlertCircle,
  ShieldCheck,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { submitAssistanceQuery, checkAssistanceStatus } from "@/app/actions/assistance"
import { updateUrlQuery } from "@/lib/url-state"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ContactAdministratorPage() {
  const [submitState, submitAction, isSubmitting] = useActionState(submitAssistanceQuery as any, null as any)
  const [statusState, checkAction, isChecking] = useActionState(checkAssistanceStatus as any, null as any)

  const [activeTab, setActiveTab] = useState<"submit" | "status">("submit")
  const [role, setRole] = useState<"student" | "faculty">("student")
  const [name, setName] = useState("")
  const [identifier, setIdentifier] = useState("")
  const [queryText, setQueryText] = useState("")
  const [formErrors, setFormErrors] = useState<{
    name?: string
    identifier?: string
    query?: string
  }>({})

  const [ticketInput, setTicketInput] = useState("")
  const [ticketError, setTicketError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.get("tab") === "status") {
      setActiveTab("status")
    }
    const code = params.get("code")
    if (code && /^\d{5}$/.test(code)) {
      setTicketInput(code)
    }
  }, [])

  useEffect(() => {
    if (submitState?.success && submitState.ticketCode) {
      setName("")
      setIdentifier("")
      setQueryText("")
      setFormErrors({})
      setTicketInput(submitState.ticketCode)
    }
  }, [submitState])

  const switchTab = (tab: "submit" | "status") => {
    setActiveTab(tab)
    updateUrlQuery({ tab: tab === "submit" ? null : tab })
  }

  const handleQuerySubmit = (e: FormEvent<HTMLFormElement>) => {
    const errors: typeof formErrors = {}
    if (name.trim().length < 2) {
      errors.name = "Please enter your full name."
    }
    const trimmedId = identifier.trim()
    if (!trimmedId || trimmedId.length < 2) {
      errors.identifier =
        role === "student" ? "Student email address is required." : "Faculty ID or email is required."
    } else if (role === "student" && !EMAIL_REGEX.test(trimmedId)) {
      errors.identifier = "Please enter a valid email address."
    }
    if (queryText.trim().length < 5) {
      errors.query = "Please write your query (at least 5 characters)."
    }

    if (Object.keys(errors).length > 0) {
      e.preventDefault()
      setFormErrors(errors)
      return
    }
    setFormErrors({})
  }

  const handleStatusSubmit = (e: FormEvent<HTMLFormElement>) => {
    const digits = ticketInput.replace(/\D/g, "")
    if (!/^\d{5}$/.test(digits)) {
      e.preventDefault()
      setTicketError("Please enter a valid 5-digit query ID (e.g. 48291).")
      return
    }
    setTicketError(null)
  }

  const copyTicketCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center px-4 py-14 relative">
      <Link
        href="/login"
        className="absolute top-6 left-6 md:top-10 md:left-10 flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors group"
      >
        <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
        <span className="text-sm font-medium">Back to Login</span>
      </Link>

      <div className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8">
        <div className="flex items-center gap-2.5 mb-5">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <div>
            <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-white block">
              ExamTrack Administrator Desk
            </span>
            <span className="text-xs text-slate-500">Account recovery &amp; help portal</span>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6">
          <button
            type="button"
            onClick={() => switchTab("submit")}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "submit"
                ? "bg-white dark:bg-slate-900 text-blue-600 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <LifeBuoy className="w-4 h-4" /> Submit Query
          </button>
          <button
            type="button"
            onClick={() => switchTab("status")}
            className={`py-2.5 px-3 rounded-lg text-xs sm:text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer ${
              activeTab === "status"
                ? "bg-white dark:bg-slate-900 text-indigo-600 shadow-sm"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            <Search className="w-4 h-4" /> Check Status
          </button>
        </div>

        {activeTab === "submit" ? (
          submitState?.success && submitState.ticketCode ? (
            <div className="space-y-5">
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  Query Sent to Administrator
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Save your unique 5-digit reference ID below to track the administrator&apos;s resolution in real time.
                </p>

                <div className="bg-white dark:bg-slate-900 border-2 border-dashed border-emerald-400 dark:border-emerald-700 rounded-xl p-4 flex items-center justify-center gap-3">
                  <span className="font-mono text-3xl font-black tracking-[0.2em] text-emerald-700 dark:text-emerald-300">
                    {submitState.ticketCode}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyTicketCode(submitState.ticketCode)}
                    className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 cursor-pointer"
                    title="Copy 5-digit ID"
                  >
                    {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>

                <p className="text-xs leading-relaxed text-emerald-900 dark:text-emerald-200 bg-emerald-100/70 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800/60 rounded-lg px-3.5 py-2.5 font-medium">
                  Please save this 5-digit Query Number safely. Use it anytime under{" "}
                  <strong>Check Status</strong> to track updates and view the administrator&apos;s resolution.
                </p>

                <div className="text-xs text-slate-500">
                  Submitted as <strong className="capitalize">{submitState.role}</strong> ({submitState.name})
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => window.location.reload()}
                  className="h-11 rounded-xl"
                >
                  Send Another
                </Button>
                <Button
                  type="button"
                  onClick={() => switchTab("status")}
                  className="h-11 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white"
                >
                  Check Status Now
                </Button>
              </div>
            </div>
          ) : (
            <form action={submitAction} onSubmit={handleQuerySubmit} noValidate className="space-y-4">
              <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
                <button
                  type="button"
                  onClick={() => {
                    setRole("student")
                    setIdentifier("")
                    setFormErrors((p) => ({ ...p, identifier: undefined }))
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    role === "student"
                      ? "bg-white dark:bg-slate-900 text-blue-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRole("faculty")
                    setIdentifier("")
                    setFormErrors((p) => ({ ...p, identifier: undefined }))
                  }}
                  className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                    role === "faculty"
                      ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-sm"
                      : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                  }`}
                >
                  Faculty
                </button>
              </div>
              <input type="hidden" name="role" value={role} />

              <div className="space-y-1.5">
                <Label htmlFor="ca-name" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  Full Name
                </Label>
                <Input
                  id="ca-name"
                  name="name"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value)
                    if (formErrors.name) setFormErrors((p) => ({ ...p, name: undefined }))
                  }}
                  placeholder="Enter your full name"
                  className="h-11 bg-white dark:bg-slate-950"
                />
                {formErrors.name && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {formErrors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ca-identifier" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  {role === "student" ? "Student Email" : "Faculty ID or Email"}
                </Label>
                <Input
                  id="ca-identifier"
                  name="identifier"
                  type={role === "student" ? "email" : "text"}
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value)
                    if (formErrors.identifier) setFormErrors((p) => ({ ...p, identifier: undefined }))
                  }}
                  placeholder={role === "student" ? "Enter your registered email" : "e.g. FAC1024 or faculty@college.edu"}
                  className="h-11 bg-white dark:bg-slate-950"
                />
                <p className="text-[11px] text-slate-400">
                  Verified automatically against registered {role === "student" ? "Student Email" : "Faculty ID / Email"} records.
                </p>
                {formErrors.identifier && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {formErrors.identifier}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="ca-query" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  Your Query
                </Label>
                <textarea
                  id="ca-query"
                  name="query"
                  rows={4}
                  value={queryText}
                  onChange={(e) => {
                    setQueryText(e.target.value)
                    if (formErrors.query) setFormErrors((p) => ({ ...p, query: undefined }))
                  }}
                  placeholder="Describe your issue (e.g. Forgot login email / Faculty ID, account locked, need password reset)..."
                  className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                />
                {formErrors.query && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {formErrors.query}
                  </p>
                )}
              </div>

              {submitState?.error && (
                <div className="text-sm text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/40 p-3 rounded-lg border border-red-200 dark:border-red-900/50">
                  {submitState.error}
                </div>
              )}

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 bg-[#1e58c8] hover:bg-blue-700 text-white font-semibold rounded-xl gap-2"
              >
                <Send className="w-4 h-4" />
                {isSubmitting ? "Sending Query..." : "Send Query"}
              </Button>
            </form>
          )
        ) : (
          <div className="space-y-5">
            <form action={checkAction} onSubmit={handleStatusSubmit} noValidate className="space-y-3">
              <div className="space-y-1.5">
                <Label htmlFor="status-code" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                  5-Digit Query Number
                </Label>
                <div className="flex gap-2">
                  <Input
                    id="status-code"
                    name="ticketCode"
                    maxLength={5}
                    inputMode="numeric"
                    value={ticketInput}
                    onChange={(e) => {
                      setTicketInput(e.target.value.replace(/\D/g, "").slice(0, 5))
                      if (ticketError) setTicketError(null)
                    }}
                    placeholder="e.g. 48291"
                    className="h-11 font-mono text-lg tracking-widest bg-white dark:bg-slate-950"
                  />
                  <Button
                    type="submit"
                    disabled={isChecking}
                    className="h-11 px-5 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded-xl shrink-0"
                  >
                    {isChecking ? "Checking..." : "Check"}
                  </Button>
                </div>
                {ticketError && (
                  <p className="text-xs text-red-500 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {ticketError}
                  </p>
                )}
              </div>
            </form>

            {statusState?.error && (
              <div className="text-sm text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/40 p-3 rounded-lg border border-red-200 dark:border-red-900/50">
                {statusState.error}
              </div>
            )}

            {statusState?.found && statusState.record && (
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold px-2.5 py-1 rounded-md bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                      #{statusState.record.ticketCode}
                    </span>
                    <span className="text-xs font-semibold capitalize px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300">
                      {statusState.record.role}
                    </span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1 rounded-full ${
                      statusState.record.status === "Resolved"
                        ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                    }`}
                  >
                    {statusState.record.status === "Resolved" ? (
                      <CheckCircle2 className="w-3.5 h-3.5" />
                    ) : (
                      <Clock className="w-3.5 h-3.5" />
                    )}
                    {statusState.record.status}
                  </span>
                </div>

                <div className="text-xs text-slate-500 space-y-1">
                  <div>
                    <strong>Name:</strong> {statusState.record.name} &bull; <strong>ID/Email:</strong>{" "}
                    {statusState.record.identifier}
                  </div>
                  <div>Submitted on {new Date(statusState.record.createdAt).toLocaleString()}</div>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                    Your Query
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                    {statusState.record.query}
                  </p>
                </div>

                {statusState.record.status === "Resolved" && statusState.record.resolution ? (
                  <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck className="w-4 h-4" /> Admin Resolution
                    </div>
                    <p className="text-sm text-slate-800 dark:text-slate-100 whitespace-pre-wrap font-medium">
                      {statusState.record.resolution}
                    </p>
                    {statusState.record.resolvedAt && (
                      <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80">
                        Resolved by {statusState.record.resolvedBy || "Administrator"} on{" "}
                        {new Date(statusState.record.resolvedAt).toLocaleString()}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800/40 text-xs text-amber-800 dark:text-amber-300">
                    Your query is awaiting administrator review. Please check back with ticket{" "}
                    <strong className="font-mono">#{statusState.record.ticketCode}</strong>.
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
