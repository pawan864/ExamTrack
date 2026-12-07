'use client'

import { useState, useActionState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { UserPlus, Copy, CheckCircle2, AlertCircle } from 'lucide-react'
import { createFacultyCredentials } from './actions'

const initialState: any = {
  success: false,
  facultyId: '',
  password: '',
  name: '',
  error: ''
}

export default function FacultyOnboardingPage() {
  const [state, formAction, isPending] = useActionState(createFacultyCredentials as any, initialState)
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    if (state.success) {
      navigator.clipboard.writeText(`Login Link: ${window.location.origin}/login\nFaculty ID: ${state.facultyId}\nPassword: ${state.password}`)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto pb-12 text-slate-800 dark:text-slate-200">
      <div>
        <h2 className="text-[28px] font-bold tracking-tight text-slate-800 dark:text-white leading-tight">
          Faculty Onboarding
        </h2>
        <p className="text-[15px] font-normal text-[#6b7280] dark:text-slate-400 mt-1">
          Generate secure credentials for new instructors.
        </p>
      </div>

      <Card className="bg-white dark:bg-slate-900 border-[#e5e7eb] dark:border-slate-800 shadow-[0_1px_2px_rgba(0,0,0,0.03)] rounded-xl">
        <CardHeader className="pb-4 border-b border-[#f3f4f6] dark:border-slate-800/50">
          <CardTitle className="text-[16px] font-semibold text-slate-800 dark:text-white flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-[#3b82f6]" /> Add New Faculty
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-6">
          
          {state.error && (
            <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-start gap-3 text-red-600">
              <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
              <div className="text-sm font-medium">{state.error}</div>
            </div>
          )}

          {state.success ? (
            <div className="space-y-6">
              <div className="p-6 bg-[#ecfdf5] dark:bg-emerald-900/10 border border-[#10b981] dark:border-emerald-800 rounded-lg text-center">
                <CheckCircle2 className="w-12 h-12 text-[#10b981] mx-auto mb-3" />
                <h3 className="text-xl font-bold text-[#065f46] dark:text-emerald-400">Credentials Generated!</h3>
                <p className="text-sm text-[#047857] dark:text-emerald-500 mt-1">
                  Share these credentials securely with {state.name}. They will be prompted to change the password on their first login.
                </p>

                <div className="mt-6 p-4 bg-white dark:bg-slate-800 rounded-md shadow-sm border border-[#34d399] dark:border-emerald-700/50 text-left space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-700">
                    <span className="text-sm font-medium text-slate-500">Faculty ID</span>
                    <span className="text-lg font-bold text-slate-900 dark:text-white font-mono tracking-widest">{state.facultyId}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-700">
                    <span className="text-sm font-medium text-slate-500">Temporary Password</span>
                    <span className="text-lg font-bold text-slate-900 dark:text-white font-mono tracking-widest">{state.password}</span>
                  </div>
                  <div className="flex justify-between items-center pt-2">
                    <span className="text-sm font-medium text-slate-500">Login Portal</span>
                    <span className="text-sm font-semibold text-[#3b82f6]">{typeof window !== 'undefined' ? window.location.origin : ''}/login</span>
                  </div>
                </div>

                <Button 
                  onClick={handleCopy} 
                  variant="outline"
                  className="mt-6 w-full bg-white dark:bg-slate-900 border-[#10b981] text-[#10b981] hover:bg-[#ecfdf5]"
                >
                  {copied ? <CheckCircle2 className="w-4 h-4 mr-2" /> : <Copy className="w-4 h-4 mr-2" />}
                  {copied ? 'Copied to Clipboard!' : 'Copy Credentials'}
                </Button>
              </div>

              <Button 
                onClick={() => window.location.reload()}
                className="w-full bg-[#3b82f6] hover:bg-[#2563eb] text-white"
              >
                Create Another Faculty Account
              </Button>
            </div>
          ) : (
            <form action={formAction} className="space-y-5">
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Full Name <span className="text-red-500">*</span></label>
                <Input name="name" placeholder="E.g. Dr. Jane Smith" required className="bg-[#f9fafb] border-slate-200" />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Mobile Number <span className="text-red-500">*</span></label>
                <Input name="mobile" type="tel" placeholder="E.g. +1 234 567 8900" required className="bg-[#f9fafb] border-slate-200" />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email Address <span className="text-slate-400 font-normal ml-1">(Optional)</span></label>
                <Input name="email" type="email" placeholder="E.g. jane.smith@university.edu" className="bg-[#f9fafb] border-slate-200" />
              </div>

              <div className="pt-4">
                <Button 
                  type="submit" 
                  disabled={isPending}
                  className="w-full bg-[#3b82f6] hover:bg-[#2563eb] text-white h-11 text-[15px] font-semibold"
                >
                  {isPending ? 'Generating Credentials...' : 'Create & Generate ID'}
                </Button>
              </div>
            </form>
          )}

        </CardContent>
      </Card>
    </div>
  )
}
