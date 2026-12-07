"use client"

import { useActionState, useState, useEffect } from "react"
import { register } from "../actions"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { BookOpen, CheckCircle2, TrendingUp, ShieldCheck, ArrowLeft } from "lucide-react"
import { motion } from "framer-motion"

export default function RegisterPage() {

  const [state, formAction, isPending] = useActionState(register as any, null as any)

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6 }} className="min-h-screen w-full overflow-x-clip flex bg-white dark:bg-slate-950">
      
      {/* LEFT SIDE - Form */}
      <motion.div initial={{ x: -50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }} className="w-full lg:w-[45%] min-h-screen flex flex-col justify-center px-6 sm:px-8 md:px-14 lg:px-16 xl:px-24 py-16 lg:py-8 bg-white dark:bg-slate-950 relative z-10">
        
        {/* Back Button */}
        <Link href="/" className="absolute top-6 left-6 md:top-10 md:left-10 flex items-center gap-2 text-slate-500 hover:text-emerald-600 transition-all group z-50">
          <ArrowLeft className="w-5 h-5 transition-transform group-hover:-translate-x-1" />
          <span className="text-sm font-medium hidden sm:inline">Back</span>
        </Link>

        <div className="w-full max-w-sm mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }} className="flex mb-6">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                <BookOpen className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
              <span className="font-bold text-2xl tracking-tight text-slate-900 dark:text-white">ExamTrack</span>
            </div>
          </motion.div>
          
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.4 }} className="space-y-1.5 mb-6">
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white">Create an account</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">Join ExamTrack to manage and scale your testing environment effortlessly.</p>
          </motion.div>

          <motion.form initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.5 }} action={formAction} className="space-y-4">
            <div className="space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Full Name</Label>
                <Input id="name" name="name" placeholder="John Doe" required className="bg-slate-50 border-slate-200 dark:bg-slate-900 dark:border-slate-800 h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Email Address</Label>
                <Input id="email" name="email" type="email" placeholder="m@example.com" required className="bg-slate-50 border-slate-200 dark:bg-slate-900 dark:border-slate-800 h-11 rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password" className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Password</Label>
                <Input id="password" name="password" type="password" placeholder="Create a strong password" required className="bg-slate-50 border-slate-200 dark:bg-slate-900 dark:border-slate-800 h-11 rounded-xl" />
              </div>
              

              {state?.error && (
                <div className="text-sm text-red-500 font-medium bg-red-50 p-3 rounded-lg border border-red-100">{state.error}</div>
              )}
            </div>
            
            <div className="pt-1">
              <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-11 rounded-xl font-bold text-[15px] shadow-lg shadow-emerald-600/20 transition-all hover:-translate-y-0.5" type="submit" disabled={isPending}>
                {isPending ? "Creating account..." : "Get Started Now"}
              </Button>
            </div>
            
            <div className="text-center text-sm text-slate-500 mt-6">
              Already have an account?{" "}
              <Link href="/login" className="text-emerald-600 hover:text-emerald-700 font-bold hover:underline transition-colors">
                Sign in here
              </Link>
            </div>
          </motion.form>
        </div>
      </motion.div>

      {/* RIGHT SIDE - UI Graphic (Emerald Theme) */}
      <motion.div initial={{ x: 50, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.8, ease: "easeOut" }} className="hidden lg:flex lg:w-[55%] lg:sticky lg:top-0 lg:h-screen bg-gradient-to-br from-[#064e3b] to-[#022c22] relative overflow-hidden flex-col justify-center items-center p-12">
        
        <div className="absolute inset-0 w-full h-full pointer-events-none opacity-20">
          <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] bg-emerald-400 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-teal-500 rounded-full blur-[150px] opacity-40"></div>
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.15) 1px, transparent 0)', backgroundSize: '32px 32px' }}></div>
        </div>

        <div className="relative z-10 w-full max-w-2xl mx-auto flex flex-col items-center">
          
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-900/50 border border-emerald-700/50 text-emerald-300 text-sm font-medium mb-6 backdrop-blur-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Join 10,000+ Educators
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-white mb-6 leading-tight">
              Supercharge your <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-300 to-teal-200">testing ecosystem</span>
            </h2>
            <p className="text-emerald-100/80 text-lg max-w-md mx-auto">
              Experience AI-driven insights, bank-grade security, and seamless sync across all your devices.
            </p>
          </div>

          <div className="relative w-full h-[380px] flex justify-center perspective-1000">
            
            <div className="absolute top-8 z-20 w-[320px] bg-white/10 backdrop-blur-xl border border-white/20 rounded-3xl p-6 shadow-2xl transition-transform duration-700 hover:-translate-y-4 hover:scale-105">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-tr from-emerald-400 to-teal-400 flex items-center justify-center shadow-lg">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="text-white font-bold">Analytics Engine</div>
                    <div className="text-emerald-200 text-xs">Real-time metrics</div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-400 w-[85%] rounded-full"></div>
                </div>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-teal-400 w-[65%] rounded-full"></div>
                </div>
                <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-green-400 w-[92%] rounded-full"></div>
                </div>
              </div>
            </div>

            <div className="absolute top-24 -left-8 z-10 w-[260px] bg-black/20 backdrop-blur-md border border-white/10 rounded-3xl p-5 shadow-2xl -rotate-6 transition-transform duration-700 hover:rotate-0 hover:-translate-y-2 hover:z-30">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-full bg-rose-500/20 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5 text-rose-300" />
                </div>
                <div className="text-white/90 font-medium text-sm">Enterprise Security</div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs text-white/70">End-to-end encryption</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs text-white/70">Proctoring AI</span>
                </div>
              </div>
            </div>

            <div className="absolute top-16 -right-12 z-10 w-[280px] bg-teal-900/40 backdrop-blur-md border border-teal-500/30 rounded-3xl p-5 shadow-2xl rotate-3 transition-transform duration-700 hover:rotate-0 hover:-translate-y-2 hover:z-30">
              <div className="flex gap-4">
                <img src="https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?auto=format&fit=crop&q=80&w=150&h=150" alt="Avatar" className="w-14 h-14 rounded-2xl object-cover border-2 border-white/20" />
                <div>
                  <div className="text-white font-semibold text-sm">AI Auto-Grading</div>
                  <div className="text-teal-200 text-xs mt-1">10,000+ papers graded</div>
                  <div className="flex -space-x-2 mt-2">
                    {[1,2,3].map(i => (
                      <div key={i} className={`w-6 h-6 rounded-full border border-teal-900 bg-white/20 backdrop-blur-sm`}></div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>
      </motion.div>
    </motion.div>
  )
}
