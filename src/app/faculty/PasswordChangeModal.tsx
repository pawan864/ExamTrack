'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { KeyRound, Lock, CheckCircle2 } from 'lucide-react'
import { changeFacultyPassword } from './actions'

export default function PasswordChangeModal() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    
    const formData = new FormData(e.currentTarget)
    const newPwd = formData.get('newPassword') as string
    const confirmPwd = formData.get('confirmPassword') as string

    if (newPwd !== confirmPwd) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (newPwd.length < 8) {
      setError('Password must be at least 8 characters')
      setLoading(false)
      return
    }

    const res = await changeFacultyPassword(newPwd)
    if (res?.error) {
      setError(res.error)
    } else {
      setSuccess(true)
      setTimeout(() => {
        window.location.reload()
      }, 1500)
    }
    setLoading(false)
  }

  if (success) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm px-4">
        <Card className="w-full max-w-md bg-white text-center p-8 border-none shadow-2xl">
          <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900">Password Updated!</h2>
          <p className="text-slate-500 mt-2">Redirecting to your dashboard...</p>
        </Card>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm px-4">
      <Card className="w-full max-w-md bg-white dark:bg-slate-900 border-none shadow-2xl overflow-hidden">
        <div className="bg-[#064e3b] dark:bg-[#065f46] p-6 text-center text-white">
          <KeyRound className="w-10 h-10 text-emerald-300 mx-auto mb-3" />
          <h2 className="text-xl font-bold">Change Default Password</h2>
          <p className="text-emerald-100/80 text-sm mt-1">Please update your password to secure your account.</p>
        </div>
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-900/20 text-red-600 border border-red-100 dark:border-red-900/50 rounded-md text-sm font-medium">
                {error}
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input name="newPassword" type="password" required className="pl-9 bg-white dark:bg-slate-950 text-slate-900 dark:text-white" placeholder="Enter 8+ characters" />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Confirm New Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <Input name="confirmPassword" type="password" required className="pl-9 bg-white dark:bg-slate-950 text-slate-900 dark:text-white" placeholder="Retype your password" />
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full bg-[#064e3b] hover:bg-[#064e3b]/90 text-white mt-4">
              {loading ? 'Updating...' : 'Secure My Account'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
