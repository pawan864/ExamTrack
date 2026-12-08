"use client"

import { useActionState, useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowLeft, BookOpen, CheckCircle2, Eye, EyeOff, KeyRound, AlertCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { resetPassword } from "../actions"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPasswordPage() {
  const [state, formAction, isPending] = useActionState(resetPassword as any, null as any)
  const [role, setRole] = useState<"student" | "faculty">("student")
  const [identifier, setIdentifier] = useState("")
  const [fullName, setFullName] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<{
    identifier?: string
    fullName?: string
    newPassword?: string
    confirmPassword?: string
  }>({})

  const hasMinLen = newPassword.length >= 8
  const hasCaseMix = /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword)
  const hasNumber = /\d/.test(newPassword)

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    const errors: typeof fieldErrors = {}
    const trimmedId = identifier.trim()
    const trimmedName = fullName.trim()

    if (!trimmedId) {
      errors.identifier =
        role === "student" ? "Registered email address is required." : "Faculty ID, mobile, or email is required."
    } else if (role === "student" && !EMAIL_REGEX.test(trimmedId)) {
      errors.identifier = "Please enter a valid email address."
    }

    if (trimmedName.length < 2) {
      errors.fullName = "Please enter your registered full name."
    }

    if (!hasMinLen || !hasCaseMix || !hasNumber) {
      errors.newPassword = "Use 8+ chars with uppercase, lowercase, and a number."
    }

    if (!confirmPassword) {
      errors.confirmPassword = "Please confirm your new password."
    } else if (newPassword !== confirmPassword) {
      errors.confirmPassword = "Passwords do not match."
    }

    if (Object.keys(errors).length > 0) {
      e.preventDefault()
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})
  }

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 flex flex-col justify-center items-center px-4 py-12 relative">
      <Link
        href="/login"
        className="absolute top-6 left-6 md:top-10 md:left-10 flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-colors group"
      >
        <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
        <span className="text-sm font-medium">Back to Login</span>
      </Link>

      <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 p-7 sm:p-9">
        <div className="flex items-center gap-2.5 mb-6">
          <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
          </div>
          <span className="font-bold text-2xl tracking-tight text-slate-900 dark:text-white">ExamTrack</span>
        </div>

        <div className="space-y-1 mb-6">
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <KeyRound className="w-5 h-5 text-blue-600" /> Reset Password
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Verify your registered account details to set a new password.
          </p>
        </div>

        {state?.success ? (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Password Updated</p>
                <p className="text-xs mt-1 opacity-90">{state.message}</p>
              </div>
            </div>
            <Link
              href="/login"
              className="w-full h-11 rounded-xl bg-[#1e58c8] hover:bg-blue-700 text-white font-semibold flex items-center justify-center transition-colors"
            >
              Return to Login
            </Link>
          </div>
        ) : (
          <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setRole("student")
                  setIdentifier("")
                  setFieldErrors({})
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  role === "student"
                    ? "bg-white dark:bg-slate-900 text-blue-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                Student Account
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole("faculty")
                  setIdentifier("")
                  setFieldErrors({})
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  role === "faculty"
                    ? "bg-white dark:bg-slate-900 text-emerald-600 shadow-sm"
                    : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
                }`}
              >
                Faculty Account
              </button>
            </div>
            <input type="hidden" name="role" value={role} />

            <div className="space-y-1.5">
              <Label htmlFor="fp-identifier" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                {role === "student" ? "Registered Email" : "Faculty ID / Mobile / Email"}
              </Label>
              <Input
                id="fp-identifier"
                name="identifier"
                type={role === "student" ? "email" : "text"}
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value)
                  if (fieldErrors.identifier) setFieldErrors((p) => ({ ...p, identifier: undefined }))
                }}
                placeholder={role === "student" ? "m@example.com" : "e.g. FAC1024 or email"}
                className="h-11 bg-white dark:bg-slate-950"
              />
              {fieldErrors.identifier && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {fieldErrors.identifier}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fp-name" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                Registered Full Name
              </Label>
              <Input
                id="fp-name"
                name="fullName"
                type="text"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value)
                  if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: undefined }))
                }}
                placeholder="Enter your full name"
                className="h-11 bg-white dark:bg-slate-950"
              />
              {fieldErrors.fullName && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {fieldErrors.fullName}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fp-new-password" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                New Password
              </Label>
              <div className="relative">
                <Input
                  id="fp-new-password"
                  name="newPassword"
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => {
                    setNewPassword(e.target.value)
                    if (fieldErrors.newPassword) setFieldErrors((p) => ({ ...p, newPassword: undefined }))
                  }}
                  placeholder="Create a strong password"
                  className="h-11 bg-white dark:bg-slate-950 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword((p) => !p)}
                  aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {newPassword.length > 0 && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] pt-0.5">
                  <span className={hasMinLen ? "text-emerald-600 font-medium" : "text-slate-400"}>
                    {hasMinLen ? "✓" : "•"} 8+ chars
                  </span>
                  <span className={hasCaseMix ? "text-emerald-600 font-medium" : "text-slate-400"}>
                    {hasCaseMix ? "✓" : "•"} A-Z &amp; a-z
                  </span>
                  <span className={hasNumber ? "text-emerald-600 font-medium" : "text-slate-400"}>
                    {hasNumber ? "✓" : "•"} Number
                  </span>
                </div>
              )}
              {fieldErrors.newPassword && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {fieldErrors.newPassword}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="fp-confirm-password" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                Confirm New Password
              </Label>
              <div className="relative">
                <Input
                  id="fp-confirm-password"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  value={confirmPassword}
                  onChange={(e) => {
                    setConfirmPassword(e.target.value)
                    if (fieldErrors.confirmPassword) setFieldErrors((p) => ({ ...p, confirmPassword: undefined }))
                  }}
                  placeholder="Confirm new password"
                  className="h-11 bg-white dark:bg-slate-950 pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword((p) => !p)}
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {fieldErrors.confirmPassword && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {fieldErrors.confirmPassword}
                </p>
              )}
            </div>

            {state?.error && (
              <div className="text-sm text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/40 p-3 rounded-lg border border-red-200 dark:border-red-900/50">
                {state.error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-11 bg-[#1e58c8] hover:bg-blue-700 text-white font-semibold rounded-xl"
            >
              {isPending ? "Updating Password..." : "Reset Password"}
            </Button>

            <p className="text-[11px] text-center text-slate-400 pt-1">
              Admin accounts must contact a system administrator to reset credentials.
            </p>
          </form>
        )}
      </div>
    </div>
  )
}
