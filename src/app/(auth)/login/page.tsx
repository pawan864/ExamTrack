"use client"

import { useActionState, useState, useEffect, type FormEvent } from "react"
import { login } from "../actions"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { BookOpen, ArrowLeft, GraduationCap, ShieldAlert, Eye, EyeOff } from "lucide-react"
import { motion, AnimatePresence } from "framer-motion"
import { SocialAuthButtons } from "@/components/auth/SocialAuthButtons"

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const images = [
  "https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&q=80&w=800",
  "https://images.unsplash.com/photo-1516321497487-e288fb19713f?auto=format&fit=crop&q=80&w=800"
];

type LoginFieldErrors = {
  identifier?: string
  password?: string
}

export default function LoginPage() {

  const [state, formAction, isPending] = useActionState(login as any, null as any)
  const [currentImgIndex, setCurrentImgIndex] = useState(0)
  const [activeRole, setActiveRole] = useState('student')
  const [identifier, setIdentifier] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<LoginFieldErrors>({})

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImgIndex((prev) => (prev + 1) % images.length)
    }, 2000)
    return () => clearInterval(timer)
  }, [])

  const handleRoleSwitch = (role: string) => {
    setActiveRole(role)
    setIdentifier('')
    setPassword('')
    setShowPassword(false)
    setFieldErrors({})
  }

  const validateLogin = (): LoginFieldErrors => {
    const errors: LoginFieldErrors = {}
    const trimmedIdentifier = identifier.trim()

    if (!trimmedIdentifier) {
      errors.identifier =
        activeRole === 'student'
          ? 'Email address is required.'
          : activeRole === 'faculty'
            ? 'Faculty ID, mobile number, or email is required.'
            : 'Admin ID is required.'
    } else if (activeRole === 'student' && !EMAIL_REGEX.test(trimmedIdentifier)) {
      errors.identifier = 'Please enter a valid email address.'
    } else if (trimmedIdentifier.length < 2) {
      errors.identifier = 'Identifier must be at least 2 characters.'
    }

    if (!password) {
      errors.password = 'Password is required.'
    } else if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters.'
    }

    return errors
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    const errors = validateLogin()
    if (Object.keys(errors).length > 0) {
      e.preventDefault()
      setFieldErrors(errors)
      return
    }
    setFieldErrors({})
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="min-h-screen w-full overflow-x-clip flex lg:flex-row-reverse bg-white dark:bg-slate-950">
      
      {/* RIGHT SIDE (Form UI) */}
      <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }} className="w-full lg:w-[40%] min-h-screen flex flex-col pt-24 pb-10 px-8 md:px-16 lg:px-24 bg-white dark:bg-slate-950 relative z-10">
        
        {/* Back Button */}
        <Link href="/" className="absolute top-8 left-8 md:top-12 md:left-12 flex items-center gap-2 text-slate-500 hover:text-blue-600 transition-all group z-50">
          <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          <span className="text-sm font-medium hidden sm:inline">Back</span>
        </Link>

        <div className="w-full max-w-sm mx-auto flex flex-col flex-1">
          
          {/* Role Selector (Stays Fixed) */}
          <div className="space-y-3 mb-8">
            <Label className="text-xs text-slate-500 font-normal uppercase tracking-wider">Select Portal</Label>
            <div className="grid grid-cols-3 gap-3">
              <label className="flex flex-col items-center gap-1 p-2 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors [&:has(input:checked)]:border-[#1e58c8] [&:has(input:checked)]:bg-blue-50 dark:[&:has(input:checked)]:bg-blue-900/20">
                <input type="radio" name="role" value="student" checked={activeRole === 'student'} onChange={(e) => handleRoleSwitch(e.target.value)} className="sr-only" form="login-form" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Student</span>
              </label>
              <label className="flex flex-col items-center gap-1 p-2 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors [&:has(input:checked)]:border-[#1e58c8] [&:has(input:checked)]:bg-blue-50 dark:[&:has(input:checked)]:bg-blue-900/20">
                <input type="radio" name="role" value="faculty" checked={activeRole === 'faculty'} onChange={(e) => handleRoleSwitch(e.target.value)} className="sr-only" form="login-form" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Faculty</span>
              </label>
              <label className="flex flex-col items-center gap-1 p-2 border border-slate-200 dark:border-slate-800 rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors [&:has(input:checked)]:border-[#1e58c8] [&:has(input:checked)]:bg-blue-50 dark:[&:has(input:checked)]:bg-blue-900/20">
                <input type="radio" name="role" value="admin" checked={activeRole === 'admin'} onChange={(e) => handleRoleSwitch(e.target.value)} className="sr-only" form="login-form" />
                <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Admin</span>
              </label>
            </div>
          </div>

          <div className="relative flex-1">
            <AnimatePresence mode="wait">
              {activeRole === 'student' && (
                <motion.div key="student" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} transition={{ duration: 0.2 }} className="w-full">
                  <div className="flex mb-10">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-8 h-8 text-blue-600" />
                      <span className="font-bold text-2xl tracking-tight text-slate-900 dark:text-white">ExamTrack</span>
                    </div>
                  </div>
                  <div className="space-y-1 mb-8">
                    <p className="text-slate-500 text-sm">Welcome back</p>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Login to your account.</h1>
                  </div>
                  <form id="login-form" action={formAction} onSubmit={handleSubmit} noValidate className="space-y-6">
                    <input type="hidden" name="role" value="student" />
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="identifier" className="text-xs text-slate-500 font-normal">Email Address</Label>
                        <Input
                          id="identifier"
                          name="identifier"
                          type="email"
                          value={identifier}
                          onChange={(e) => {
                            setIdentifier(e.target.value)
                            if (fieldErrors.identifier) setFieldErrors((prev) => ({ ...prev, identifier: undefined }))
                          }}
                          placeholder="Enter Email"
                          required
                          aria-invalid={Boolean(fieldErrors.identifier)}
                          className="bg-white dark:bg-slate-900 h-11"
                        />
                        {fieldErrors.identifier && <p className="text-xs text-red-500 font-medium">{fieldErrors.identifier}</p>}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="password" className="text-xs text-slate-500 font-normal">Password</Label>
                          <Link href="/forgot-password" className="text-xs font-medium text-blue-600 hover:underline">
                            Forgot Password?
                          </Link>
                        </div>
                        <div className="relative">
                          <Input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value)
                              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }))
                            }}
                            placeholder="Enter Password"
                            required
                            aria-invalid={Boolean(fieldErrors.password)}
                            className="bg-white dark:bg-slate-900 h-11 pr-11"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {fieldErrors.password && <p className="text-xs text-red-500 font-medium">{fieldErrors.password}</p>}
                      </div>
                      {state?.error && <div className="text-sm text-red-500 font-medium">{state.error}</div>}
                    </div>
                    <Button className="w-full bg-[#1e58c8] hover:bg-blue-700 text-white h-11 font-medium" type="submit" disabled={isPending}>
                      {isPending ? "Signing in..." : "Login"}
                    </Button>
                  </form>
                  <SocialAuthButtons mode="login" />
                  <div className="text-center text-sm text-slate-500 mt-7">
                    Don't have an account ? {" "}
                    <Link href="/register" className="text-blue-600 hover:underline">
                      Create new account
                    </Link>
                  </div>
                </motion.div>
              )}

              {activeRole === 'faculty' && (
                <motion.div key="faculty" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} transition={{ duration: 0.2 }} className="w-full">
                  <div className="flex mb-10">
                    <div className="flex items-center gap-2">
                      <GraduationCap className="w-8 h-8 text-emerald-600" />
                      <span className="font-bold text-2xl tracking-tight text-slate-900 dark:text-white">Educator Portal</span>
                    </div>
                  </div>
                  <div className="space-y-1 mb-8">
                    <p className="text-slate-500 text-sm">Faculty Access</p>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Login to your dashboard.</h1>
                  </div>
                  <form id="login-form" action={formAction} onSubmit={handleSubmit} noValidate className="space-y-6">
                    <input type="hidden" name="role" value="faculty" />
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="identifier" className="text-xs text-slate-500 font-normal">Faculty ID / Mobile / Email</Label>
                        <Input
                          id="identifier"
                          name="identifier"
                          type="text"
                          value={identifier}
                          onChange={(e) => {
                            setIdentifier(e.target.value)
                            if (fieldErrors.identifier) setFieldErrors((prev) => ({ ...prev, identifier: undefined }))
                          }}
                          placeholder="e.g. 52720 or +91 9876543210"
                          required
                          aria-invalid={Boolean(fieldErrors.identifier)}
                          className="bg-white dark:bg-slate-900 h-11 border-emerald-200 focus:border-emerald-500"
                        />
                        {fieldErrors.identifier && <p className="text-xs text-red-500 font-medium">{fieldErrors.identifier}</p>}
                      </div>
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="password" className="text-xs text-slate-500 font-normal">Password</Label>
                          <Link href="/forgot-password" className="text-xs font-medium text-emerald-600 hover:underline">
                            Forgot Password?
                          </Link>
                        </div>
                        <div className="relative">
                          <Input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value)
                              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }))
                            }}
                            placeholder="Enter Password"
                            required
                            aria-invalid={Boolean(fieldErrors.password)}
                            className="bg-white dark:bg-slate-900 h-11 border-emerald-200 focus:border-emerald-500 pr-11"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {fieldErrors.password && <p className="text-xs text-red-500 font-medium">{fieldErrors.password}</p>}
                      </div>
                      {state?.error && <div className="text-sm text-red-500 font-medium">{state.error}</div>}
                    </div>
                    <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11 font-medium" type="submit" disabled={isPending}>
                      {isPending ? "Authenticating..." : "Access Dashboard"}
                    </Button>
                  </form>
                  <div className="text-center text-sm text-slate-500 mt-10">
                    Don't have a Faculty ID? Contact your administrator.
                  </div>
                </motion.div>
              )}

              {activeRole === 'admin' && (
                <motion.div key="admin" initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -20, opacity: 0 }} transition={{ duration: 0.2 }} className="w-full">
                  <div className="flex mb-10">
                    <div className="flex items-center gap-2">
                      <ShieldAlert className="w-8 h-8 text-indigo-600" />
                      <span className="font-bold text-2xl tracking-tight text-slate-900 dark:text-white">Admin Secure</span>
                    </div>
                  </div>
                  <div className="space-y-1 mb-8">
                    <p className="text-slate-500 text-sm">System Administration</p>
                    <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Enter platform credentials.</h1>
                  </div>
                  <form id="login-form" action={formAction} onSubmit={handleSubmit} noValidate className="space-y-6">
                    <input type="hidden" name="role" value="admin" />
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="identifier" className="text-xs text-slate-500 font-normal">Admin ID</Label>
                        <Input
                          id="identifier"
                          name="identifier"
                          type="text"
                          value={identifier}
                          onChange={(e) => {
                            setIdentifier(e.target.value)
                            if (fieldErrors.identifier) setFieldErrors((prev) => ({ ...prev, identifier: undefined }))
                          }}
                          placeholder="Enter Admin ID"
                          required
                          aria-invalid={Boolean(fieldErrors.identifier)}
                          className="bg-white dark:bg-slate-900 h-11 border-indigo-200 focus:border-indigo-500"
                        />
                        {fieldErrors.identifier && <p className="text-xs text-red-500 font-medium">{fieldErrors.identifier}</p>}
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="password" className="text-xs text-slate-500 font-normal">Password</Label>
                        <div className="relative">
                          <Input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => {
                              setPassword(e.target.value)
                              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }))
                            }}
                            placeholder="Enter Password"
                            required
                            aria-invalid={Boolean(fieldErrors.password)}
                            className="bg-white dark:bg-slate-900 h-11 border-indigo-200 focus:border-indigo-500 pr-11"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword((prev) => !prev)}
                            aria-label={showPassword ? "Hide password" : "Show password"}
                            className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                        {fieldErrors.password && <p className="text-xs text-red-500 font-medium">{fieldErrors.password}</p>}
                      </div>
                      {state?.error && <div className="text-sm text-red-500 font-medium">{state.error}</div>}
                    </div>
                    <Button className="w-full bg-indigo-600 hover:bg-indigo-700 text-white h-11 font-medium" type="submit" disabled={isPending}>
                      {isPending ? "Verifying..." : "System Login"}
                    </Button>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-8 pt-4 border-t border-slate-100 dark:border-slate-800 text-center text-xs text-slate-500">
            Need Assistance?{" "}
            <Link href="/contact-administrator" className="font-semibold text-blue-600 hover:underline">
              Contact Administrator
            </Link>
          </div>
        </div>
      </motion.div>

      {/* LEFT SIDE (Graphic UI) - Reverted to Original */}
      <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, ease: "easeOut" }} className="hidden lg:flex lg:w-[60%] lg:sticky lg:top-0 lg:h-screen bg-[#08153a] relative overflow-hidden flex-col py-12 px-12 xl:px-16">
        
        <div className="absolute top-0 right-0 w-full h-full pointer-events-none opacity-20 z-0">
            <svg viewBox="0 0 1000 1000" className="w-full h-full object-cover" xmlns="http://www.w3.org/2000/svg">
              <path d="M -100,500 1 300,800 800,200 T 1200,600" fill="none" stroke="white" strokeWidth="2" strokeDasharray="10,10" />
              <path d="M -100,800 q 400,600 900,900" fill="none" stroke="#4a8ce8" strokeWidth="2" strokeDasharray="10,10" />
            </svg>
        </div>

        <div className="relative z-10 w-full max-w-2xl mx-auto flex flex-col h-full">
          
          <div>
            <div className="flex items-center gap-2 mb-6">
              {images.map((_, idx) => (
                <div key={idx} className={`h-[6px] rounded-full transition-all duration-500 ${idx === currentImgIndex ? "w-12 bg-blue-500" : "w-2 bg-white/50"}`}></div>
              ))}
            </div>

            <h1 className="text-4xl lg:text-[44px] font-bold text-white mb-4 leading-[1.2]">
              The Complete Exam Lifecycle Platform
            </h1>
            <p className="text-slate-300 text-lg mb-4">
              Orchestrate every step of the testing process with our integrated enterprise AI tools.
            </p>
          </div>

          <div className="flex-1 w-full flex items-center justify-center min-h-[200px] py-2">
            <div className="relative w-[90%] max-w-[420px] mx-auto mt-2 transition-transform duration-500 hover:scale-105">
              <div className="relative z-10 w-full aspect-[16/10] bg-black rounded-t-[20px] border-t-[14px] border-l-[14px] border-r-[14px] border-b-[18px] border-slate-900 shadow-2xl overflow-hidden flex flex-col">
                <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-slate-950 rounded-full z-30 shadow-[inset_0_0_2px_rgba(255,255,255,0.2)]"></div>
                <div className="relative w-full h-full overflow-hidden bg-slate-900 rounded-sm">
                    {images.map((img, idx) => (
                      <div 
                        key={idx}
                        className="absolute inset-0 transition-transform duration-700 ease-in-out"
                        style={{
                          transform: `translateX(${(idx - currentImgIndex) * 100}%)`
                        }}
                      >
                        <img 
                          src={img} 
                          alt="ExamTrack AI" 
                          className="object-cover h-full w-full opacity-90" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#08153a] via-transparent to-transparent opacity-40"></div>
                      </div>
                    ))}
                </div>
              </div>
              <div className="relative z-20 w-[114%] -ml-[7%] h-[18px] bg-slate-300 rounded-b-3xl shadow-[0_30px_60px_rgba(0,0,0,0.8)] flex justify-center border-t border-slate-400">
                <div className="w-24 h-1.5 mt-0.5 bg-slate-400 rounded-b-md opacity-40"></div>
              </div>
              <div className="relative z-10 w-[112%] -ml-[6%] h-1 bg-slate-400 rounded-b-3xl"></div>
            </div>
          </div>

          <div className="mt-auto pt-6">
            <div className="w-full border-t border-slate-700/60 mb-4"></div>
            <p className="text-white text-[15px] mb-3">The ExamTrack Suite</p>

            <div className="flex flex-wrap gap-3">
              {[
                { name: "EXAMTRACK.Tasks", color: "text-indigo-600" },
                { name: "EXAMTRACK.GenAI", color: "text-rose-600" },
                { name: "EXAMTRACK.Secure", color: "text-emerald-600" },
                { name: "EXAMTRACK.Monitor", color: "text-blue-600" },
                { name: "EXAMTRACK.Sync", color: "text-amber-600" },
              ].map((product) => (
                <div key={product.name} className="bg-white rounded px-4 py-2 flex items-center justify-center min-w-[100px] h-[36px]">
                  <span className={`font-black text-xs tracking-tight ${product.color}`}>{product.name}</span>
                </div>
              ))}
            </div>
          </div>

        </div>
      </motion.div>
    </motion.div>
  );
}
