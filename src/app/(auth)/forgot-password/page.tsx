"use client"

import { useActionState, useEffect, useState, type FormEvent } from "react"
import Link from "next/link"
import { ArrowLeft, BookOpen, CheckCircle2, Eye, EyeOff, KeyRound, AlertCircle, ShieldCheck } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { verifyResetAccount, updateResetPassword } from "../actions"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function ForgotPasswordPage() {
  const [verifyState, verifyAction, isVerifying] = useActionState(verifyResetAccount as any, null as any)
  const [updateState, updateAction, isUpdating] = useActionState(updateResetPassword as any, null as any)

  const [role, setRole] = useState<"student" | "faculty">("student")
  const [identifier, setIdentifier] = useState("")
  const [verifyError, setVerifyError] = useState<string | null>(null)
  const [verifiedData, setVerifiedData] = useState<{
    resetToken: string
    accountLabel: string
    role: string
  } | null>(null)

  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [pwdErrors, setPwdErrors] = useState<{
    newPassword?: string
    confirmPassword?: string
  }>({})

  useEffect(() => {
    if (verifyState?.verified && verifyState.resetToken) {
      setVerifiedData({
        resetToken: verifyState.resetToken,
        accountLabel: verifyState.accountLabel || identifier.trim(),
        role: verifyState.role || role,
      })
      setNewPassword("")
      setConfirmPassword("")
      setPwdErrors({})
    }
  }, [verifyState, identifier, role])

  const hasMinLen = newPassword.length >= 8
  const hasCaseMix = /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword)
  const hasNumber = /\d/.test(newPassword)

  const handleVerifySubmit = (e: FormEvent<HTMLFormElement>) => {
    const trimmedId = identifier.trim()
    if (!trimmedId) {
      e.preventDefault()
      setVerifyError(
        role === "student" ? "Registered email address is required." : "Faculty ID, mobile, or email is required."
      )
      return
    }
    if (role === "student" && !EMAIL_REGEX.test(trimmedId)) {
      e.preventDefault()
      setVerifyError("Please enter a valid email address.")
      return
    }
    setVerifyError(null)
  }

  const handleUpdateSubmit = (e: FormEvent<HTMLFormElement>) => {
    const errors: typeof pwdErrors = {}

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
      setPwdErrors(errors)
      return
    }
    setPwdErrors({})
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
            <KeyRound className="w-5 h-5 text-blue-600" />
            {updateState?.success
              ? "Password Updated"
              : verifiedData
                ? "Set New Password"
                : "Forgot Password"}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {updateState?.success
              ? "Your password is updated immediately. Sign in below."
              : verifiedData
                ? "Account verified! Enter and confirm your new password."
                : role === "student"
                  ? "Enter your registered student email to verify your account."
                  : "Enter your Faculty ID, mobile, or email to verify your account."}
          </p>
        </div>

        {updateState?.success ? (
          <div className="space-y-5">
            <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-sm">Ready to Login</p>
                <p className="text-xs mt-1 opacity-90">{updateState.message}</p>
              </div>
            </div>
            <Link
              href="/login"
              className="w-full h-11 rounded-xl bg-[#1e58c8] hover:bg-blue-700 text-white font-semibold flex items-center justify-center transition-colors"
            >
              Login with New Password
            </Link>
          </div>
        ) : !verifiedData ? (
          <form action={verifyAction} onSubmit={handleVerifySubmit} noValidate className="space-y-5">
            <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
              <button
                type="button"
                onClick={() => {
                  setRole("student")
                  setIdentifier("")
                  setVerifyError(null)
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
                  setVerifyError(null)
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
                {role === "student" ? "Student Email Address" : "Faculty ID / Mobile / Email"}
              </Label>
              <Input
                id="fp-identifier"
                name="identifier"
                type={role === "student" ? "email" : "text"}
                value={identifier}
                onChange={(e) => {
                  setIdentifier(e.target.value)
                  if (verifyError) setVerifyError(null)
                }}
                placeholder={role === "student" ? "Enter your registered email" : "e.g. 52720, +91..., or email"}
                className="h-11 bg-white dark:bg-slate-950"
              />
              {verifyError && (
                <p className="text-xs text-red-500 flex items-center gap-1 mt-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {verifyError}
                </p>
              )}
            </div>

            {verifyState?.error && (
              <div className="text-sm text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/40 p-3 rounded-lg border border-red-200 dark:border-red-900/50">
                {verifyState.error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isVerifying}
              className={`w-full h-11 text-white font-semibold rounded-xl ${
                role === "faculty" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-[#1e58c8] hover:bg-blue-700"
              }`}
            >
              {isVerifying ? "Verifying Account..." : "Verify & Continue"}
            </Button>
          </form>
        ) : (
          <form action={updateAction} onSubmit={handleUpdateSubmit} noValidate className="space-y-4">
            <input type="hidden" name="resetToken" value={verifiedData.resetToken} />

            <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/70 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-200 truncate">
                  Verified ({verifiedData.role}): {verifiedData.accountLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setVerifiedData(null)
                  setNewPassword("")
                  setConfirmPassword("")
                  setPwdErrors({})
                }}
                className="text-xs font-semibold text-blue-600 hover:underline shrink-0 cursor-pointer"
              >
                Change
              </button>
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
                    if (pwdErrors.newPassword) setPwdErrors((p) => ({ ...p, newPassword: undefined }))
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
              {pwdErrors.newPassword && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {pwdErrors.newPassword}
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
                    if (pwdErrors.confirmPassword) setPwdErrors((p) => ({ ...p, confirmPassword: undefined }))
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
              {pwdErrors.confirmPassword && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {pwdErrors.confirmPassword}
                </p>
              )}
            </div>

            {updateState?.error && (
              <div className="text-sm text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/40 p-3 rounded-lg border border-red-200 dark:border-red-900/50">
                {updateState.error}
              </div>
            )}

            <Button
              type="submit"
              disabled={isUpdating}
              className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl"
            >
              {isUpdating ? "Updating Password..." : "Update Password"}
            </Button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500">
          Need Assistance?{" "}
          <Link href="/contact-administrator" className="font-semibold text-blue-600 hover:underline">
            Contact Administrator
          </Link>
        </div>
      </div>
    </div>
  )
}
