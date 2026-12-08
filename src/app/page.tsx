import dbConnect from '@/lib/mongodb'
import Exam from '@/models/Exam'
import { FadeUp } from "@/components/FadeUp";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { ThemeToggle } from "@/components/ThemeToggle";
import StudentAchievers from '@/components/StudentAchievers';
import { UploadCloud, Cpu, Laptop, Quote, BookOpen, Calendar, Trophy, ArrowRight, BrainCircuit, ShieldCheck, LineChart, Sparkles, CheckCircle2, Users, Rocket, Target, Handshake, Heart, Star, ChevronDown, Bot, MessageSquare, Globe, Mail, MessageCircle, Database, Cog, Blocks, Headset, Info, Phone, ExternalLink, Clock, Briefcase } from 'lucide-react'
import Link from 'next/link'
import { Button, buttonVariants } from '@/components/ui/button'

import { getSession } from '@/lib/auth'
import User from '@/models/User'
import DashboardView from '@/components/DashboardView'
import MetricsSection from '@/components/MetricsSection'
import HeroBackground from '@/components/HeroBackground'
import { MobileHomeNav } from '@/components/MobileHomeNav'
import { NavbarPlatformMenu } from '@/components/NavbarPlatformMenu'

function LandingPage({ isLoggedIn }: { isLoggedIn?: boolean }) {
 return (
 <div className="overflow-x-clip min-h-screen flex flex-col font-sans bg-[#fcfaf5] dark:bg-[#020817] ">
 {/* Header */}
 <header className="bg-[#fcfaf5]/90 dark:bg-[#020817]/90 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50">
 <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 h-16 sm:h-20 flex items-center justify-between gap-2">
 {/* Logo */}
 <div className="flex items-center gap-2 shrink-0">
 <BookOpen className="w-6 h-6 sm:w-7 sm:h-7 text-indigo-950 dark:text-indigo-300" />
 <div className="font-black text-xl sm:text-2xl tracking-tighter flex items-center justify-center">
 <span className="text-blue-600 dark:text-blue-400 ">Exam</span><span className="text-purple-600 dark:text-purple-400 ">Track</span>
 <sup className="text-xs sm:text-sm font-normal text-slate-700 dark:text-slate-400 ml-0.5">®</sup>
 </div>
 </div>
 {/* Nav */}
 <nav className="hidden lg:flex items-center gap-8 font-medium text-slate-700 dark:text-slate-300 text-sm h-full">
 
 {/* Nav Item 1: Products (Mega Menu) */}
 <div className="relative group h-20 flex items-center">
 <div className="flex items-center gap-1 cursor-pointer group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
 Products <ChevronDown className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180"/>
 </div>
 <div className="absolute top-full left-1/2 -translate-x-1/2 w-[650px] bg-[#fdf7f0] dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 opacity-0 invisible translate-y-3 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50 p-6 grid grid-cols-2 gap-x-8 gap-y-6 cursor-default">
 <div className="col-span-2 text-[11px] font-extrabold text-slate-800 dark:text-slate-300 tracking-widest uppercase mb-1">Our Platform</div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center shrink-0">
 <BookOpen className="w-5 h-5 text-blue-600 dark:text-blue-400 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">EXAMTRACK.Tasks</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Automated syllabus parsing</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center shrink-0">
 <LineChart className="w-5 h-5 text-indigo-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">EXAMTRACK.Monitor</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Real-time progress analytics</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-teal-50 dark:bg-teal-950/60 flex items-center justify-center shrink-0">
 <BrainCircuit className="w-5 h-5 text-teal-600 dark:text-teal-400 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">EXAMTRACK.GenAI</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">AI-generated mock exams</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-red-50 dark:bg-red-950/60 flex items-center justify-center shrink-0">
 <ShieldCheck className="w-5 h-5 text-red-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">EXAMTRACK.Secure</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Strict proctoring engine</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-orange-50 dark:bg-orange-950/60 flex items-center justify-center shrink-0">
 <Globe className="w-5 h-5 text-orange-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">EXAMTRACK.Sync</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">LMS & SIS integrations</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center shrink-0">
 <Database className="w-5 h-5 text-purple-600 dark:text-purple-400 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">EXAMTRACK.DataFlow</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Custom reporting & exports</div>
 </div>
 </div>
 </div>
 </div>

 {/* Nav Item 2: Services & Technology */}
 <div className="relative group h-20 flex items-center">
 <div className="flex items-center gap-1 cursor-pointer group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
 Services & Technology <ChevronDown className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180"/>
 </div>
 <div className="absolute top-full left-1/2 -translate-x-1/2 w-[420px] bg-[#fdf7f0] dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 opacity-0 invisible translate-y-3 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50 p-6 flex flex-col gap-6 cursor-default">
 <div className="text-[11px] font-extrabold text-slate-800 dark:text-slate-300 tracking-widest uppercase mb-1">Expertise</div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center shrink-0">
 <Cog className="w-5 h-5 text-indigo-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Implementation Hub</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Expert deployment & onboarding</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-fuchsia-50 dark:bg-fuchsia-950/60 flex items-center justify-center shrink-0">
 <Blocks className="w-5 h-5 text-fuchsia-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Custom Integration</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Tailored API connections</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-cyan-50 dark:bg-cyan-950/60 flex items-center justify-center shrink-0">
 <ShieldCheck className="w-5 h-5 text-cyan-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Security Architecture</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Enterprise-grade protection</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center shrink-0">
 <Headset className="w-5 h-5 text-rose-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">24/7 Global Support</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Around the clock technical help</div>
 </div>
 </div>
 </div>
 </div>

 {/* Nav Item 3: Why EXAMTRACK */}
 <div className="relative group h-20 flex items-center">
 <div className="flex items-center gap-1 cursor-pointer text-teal-700 dark:text-teal-400">
 Why EXAMTRACK <ChevronDown className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180"/>
 </div>
 <div className="absolute top-full left-1/2 -translate-x-1/2 w-[420px] bg-[#fdf7f0] dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 opacity-0 invisible translate-y-3 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50 p-6 flex flex-col gap-6 cursor-default">
 <div className="text-[11px] font-extrabold text-slate-800 dark:text-slate-300 tracking-widest uppercase mb-1">Our Company</div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center shrink-0">
 <Heart className="w-5 h-5 text-rose-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Our Story</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">The mission driving us forward</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center shrink-0">
 <Star className="w-5 h-5 text-amber-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Customer Success</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Read how others succeed</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
 <LineChart className="w-5 h-5 text-emerald-600 dark:text-emerald-400 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">ROI Calculator</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Measure your institutional impact</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center shrink-0">
 <Rocket className="w-5 h-5 text-blue-600 dark:text-blue-400 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Careers</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Join our growing global team</div>
 </div>
 </div>
 </div>
 </div>

 {/* Nav Item 4: Resources */}
 <div className="relative group h-20 flex items-center">
 <div className="flex items-center gap-1 cursor-pointer group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
 Resources <ChevronDown className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180"/>
 </div>
 <div className="absolute top-full left-1/2 -translate-x-1/2 w-[420px] bg-[#fdf7f0] dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 opacity-0 invisible translate-y-3 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50 p-6 flex flex-col gap-6 cursor-default">
 <div className="text-[11px] font-extrabold text-slate-800 dark:text-slate-300 tracking-widest uppercase mb-1">Learn & Connect</div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center shrink-0">
 <BookOpen className="w-5 h-5 text-indigo-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Blog</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Latest insights and product updates</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-pink-50 dark:bg-pink-950/60 flex items-center justify-center shrink-0">
 <MessageSquare className="w-5 h-5 text-pink-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Webinars</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Live and on-demand sessions</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-sky-50 dark:bg-sky-950/60 flex items-center justify-center shrink-0">
 <Globe className="w-5 h-5 text-sky-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Whitepapers</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">In-depth industry research</div>
 </div>
 </div>
 <div className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
 <Sparkles className="w-5 h-5 text-slate-700 dark:text-slate-200" />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">API Documentation</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Developer guides and references</div>
 </div>
 </div>
 </div>
 </div>
 {/* Nav Item: About Us */}
 <div className="relative group h-20 flex items-center">
 <div className="flex items-center gap-1 cursor-pointer group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
 About Us <ChevronDown className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180"/>
 </div>
 <div className="absolute top-full left-1/2 -translate-x-1/2 w-[420px] bg-[#fdf7f0] dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 opacity-0 invisible translate-y-3 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50 p-6 flex flex-col gap-6 cursor-default">
 <div className="text-[11px] font-extrabold text-slate-800 dark:text-slate-300 tracking-widest uppercase mb-1">Company</div>
 
 <Link href="/about/team" className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/60 flex items-center justify-center shrink-0">
 <Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Leadership Team</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Meet the people behind ExamTrack</div>
 </div>
 </Link>
 
 <Link href="/careers" className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-purple-50 dark:bg-purple-950/60 flex items-center justify-center shrink-0">
 <Rocket className="w-5 h-5 text-purple-600 dark:text-purple-400 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Careers</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Join our growing remote team</div>
 </div>
 </Link>
 
 <Link href="/about/locations" className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-950/60 flex items-center justify-center shrink-0">
 <Globe className="w-5 h-5 text-blue-600 dark:text-blue-400 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Global Presence</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Our offices and remote hubs</div>
 </div>
 </Link>
 </div>
 </div>

 {/* Nav Item: Contact Us */}
 <div className="relative group h-20 flex items-center">
 <div className="flex items-center gap-1 cursor-pointer group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
 Contact Us <ChevronDown className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180"/>
 </div>
 <div className="absolute top-full left-1/2 -translate-x-1/2 w-[420px] bg-[#fdf7f0] dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 opacity-0 invisible translate-y-3 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50 p-6 flex flex-col gap-6 cursor-default">
 <div className="text-[11px] font-extrabold text-slate-800 dark:text-slate-300 tracking-widest uppercase mb-1">Get in Touch</div>
 
 <Link href="/contact/sales" className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-teal-50 dark:bg-teal-950/60 flex items-center justify-center shrink-0">
 <Headset className="w-5 h-5 text-teal-600 dark:text-teal-400 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Sales & Enterprise</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Talk to our enterprise solution experts</div>
 </div>
 </Link>
 
 <Link href="/contact-administrator" className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-amber-50 dark:bg-amber-950/60 flex items-center justify-center shrink-0">
 <MessageCircle className="w-5 h-5 text-amber-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Support Helpdesk</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Get technical assistance and guidance</div>
 </div>
 </Link>
 
 <Link href="/contact/partners" className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center shrink-0">
 <Handshake className="w-5 h-5 text-rose-600 " />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Partnerships</div>
 <div className="text-xs text-slate-700 dark:text-slate-400 ">Become an integrated technology partner</div>
 </div>
 </Link>
 </div>
 </div>
 
 {/* Nav Item: Careers */}
 <div className="relative group h-20 flex items-center">
 <div className="flex items-center gap-1 cursor-pointer group-hover:text-teal-700 dark:group-hover:text-teal-400 transition-colors">
 Careers <ChevronDown className="w-4 h-4 transition-transform duration-200 group-hover:rotate-180"/>
 </div>
 <div className="absolute top-full left-1/2 -translate-x-1/2 w-[380px] bg-[#fdf7f0] dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 opacity-0 invisible translate-y-3 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 transition-all duration-300 z-50 p-6 flex flex-col gap-6 cursor-default">
 <div className="text-[11px] font-extrabold text-slate-800 dark:text-slate-300 tracking-widest uppercase mb-1">Join ExamTrack</div>

 <Link href="/careers#open-roles" className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-teal-50 dark:bg-teal-950/60 flex items-center justify-center shrink-0">
 <Briefcase className="w-5 h-5 text-teal-600 dark:text-teal-400" />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Open Positions</div>
 <div className="text-xs text-slate-700 dark:text-slate-400">Explore engineering, design &amp; support roles</div>
 </div>
 </Link>

 <Link href="/careers" className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-rose-50 dark:bg-rose-950/60 flex items-center justify-center shrink-0">
 <Heart className="w-5 h-5 text-rose-600" />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Life &amp; Benefits</div>
 <div className="text-xs text-slate-700 dark:text-slate-400">Remote-first culture &amp; team perks</div>
 </div>
 </Link>

 <Link href="/about/team" className="group/item flex gap-4 hover:bg-white dark:hover:bg-slate-800 p-3 -m-3 rounded-xl cursor-pointer transition-colors">
 <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950/60 flex items-center justify-center shrink-0">
 <Users className="w-5 h-5 text-indigo-600" />
 </div>
 <div>
 <div className="text-sm font-bold text-slate-900 dark:text-white group-hover/item:text-[#0f766e] dark:group-hover/item:text-teal-400 transition-colors mb-0.5">Our Team</div>
 <div className="text-xs text-slate-700 dark:text-slate-400">Meet the educators &amp; builders behind ExamTrack</div>
 </div>
 </Link>
 </div>
 </div>

 <NavbarPlatformMenu />
 </nav>
 {/* Auth Buttons & Mobile Nav */}
 <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
 <ThemeToggle />
 <Link href="/login" className="hidden sm:inline-block text-slate-800 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold text-sm px-3 sm:px-4 py-2 transition-colors">
 Login
 </Link>

 <Link href="/register" className="bg-[#0f766e] hover:bg-[#0d9488] text-white px-3.5 sm:px-6 py-2 sm:py-2.5 rounded-full font-semibold text-xs sm:text-sm transition-colors shadow-md">
 Register
 </Link>
 <MobileHomeNav />
 </div>
 </div>
 </header>

 {/* Main Content */}
 <main className="flex-1 flex flex-col">
 {/* Hero Section */}
 <section className="bg-[#0a1526] text-white pt-14 pb-20 sm:pt-28 sm:pb-36 relative overflow-hidden">
 {/* Animated Background Slideshow */}
 <HeroBackground />
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/15 text-teal-300 text-xs sm:text-sm font-semibold mb-6 sm:mb-8 border border-teal-400/30">
 EXAMTRACK 2.0 ENTERPRISE EDITION IS LIVE
 </div>
 <h1 data-aos="fade-up" className="text-3xl sm:text-5xl md:text-7xl font-extrabold tracking-tight mb-6 sm:mb-8 leading-tight text-white">
 The Exam Preparation <br className="hidden sm:inline"/> Experience Platform
 </h1>
 <p data-aos="fade-up" data-aos-delay="100" className="text-base sm:text-lg md:text-xl text-slate-200 max-w-3xl mx-auto mb-8 sm:mb-12 leading-relaxed">
 Transform how your institution prepares for success. Automate syllabus tracking, generate rigorous mock exams, and secure your testing environment with our enterprise-grade infrastructure.
 </p>
 <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center px-2 sm:px-0">
 <Link href="/register" className="w-full sm:w-auto bg-[#0f766e] hover:bg-[#0d9488] text-white px-6 sm:px-8 py-3 sm:py-3.5 rounded-full font-semibold text-base sm:text-lg transition-colors shadow-lg">
 Get Started Today
 </Link>
 <Link href="/login" className="w-full sm:w-auto bg-white/10 hover:bg-white/20 text-white border border-white/30 px-6 sm:px-8 py-3 sm:py-3.5 rounded-full font-semibold text-base sm:text-lg transition-colors backdrop-blur-sm">
 Contact Sales
 </Link>
 </div>
 </div>
 </section>

 {/* Trust Ribbon */}
 <section className="bg-[#050b14] border-t border-b border-slate-800 py-10">
 <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16">
 <span className="text-sm font-bold text-slate-400 tracking-widest uppercase">Certified & Trusted</span>
 <div className="flex flex-wrap justify-center gap-8">
 <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
 <ShieldCheck className="w-5 h-5 text-teal-400"/> ISO 27001
 </div>
 <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
 <ShieldCheck className="w-5 h-5 text-teal-400"/> SOC 2 Type II
 </div>
 <div className="flex items-center gap-2 text-slate-200 font-semibold text-sm">
 <ShieldCheck className="w-5 h-5 text-teal-400"/> GDPR Compliant
 </div>
 </div>
 </div>
 </section>

 {/* Features Section */}
 <section className="py-24 bg-[#f5ede0] dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 relative">
 <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-30 dark:opacity-5"></div>
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
 <div className="text-center max-w-3xl mx-auto mb-20">
 <h2 className="text-3xl md:text-5xl font-black text-[#0f766e] dark:text-teal-400 mb-6 tracking-tight">Enterprise-grade learning infrastructure.</h2>
 <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed italic">Everything you need to orchestrate the perfect exam lifecycle, from initial syllabus parsing to final proctored assessment.</p>
 </div>
 
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
 {/* Feature 1 */}
 
 <div data-aos="fade-up" data-aos-delay="100" className="group h-full relative p-8 rounded-3xl bg-[#fefbfa] dark:bg-slate-900 border border-orange-100 dark:border-slate-800 hover:border-indigo-500 hover:shadow-[0_8px_30px_rgb(79,70,229,0.12)] transition-all duration-300 hover:-translate-y-1.5 overflow-hidden cursor-pointer">
 <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -mr-10 -mt-10"></div>
 <div className="relative w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-orange-100 dark:border-slate-700 mb-6 group-hover:scale-110 group-hover:bg-indigo-600 group-hover:border-indigo-600 transition-all duration-300 shadow-sm">
 <BrainCircuit className="w-7 h-7 text-indigo-600 group-hover:text-white transition-colors" />
 </div>
 <div className="relative">
 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 transition-colors">AI Mock Generation</h3>
 <p className="text-slate-800 dark:text-slate-300 leading-relaxed mb-8">Turn any PDF syllabus or lecture note into a rigorous, multi-format practice exam instantaneously using our advanced LLM engine.</p>
 <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
 Explore Feature <ArrowRight className="w-4 h-4" />
 </div>
 </div>
 </div>

 {/* Feature 2 */}
 
 <div data-aos="fade-up" data-aos-delay="200" className="group h-full relative p-8 rounded-3xl bg-[#fefbfa] dark:bg-slate-900 border border-orange-100 dark:border-slate-800 hover:border-red-500 hover:shadow-[0_8px_30px_rgb(239,68,68,0.12)] transition-all duration-300 hover:-translate-y-1.5 overflow-hidden cursor-pointer">
 <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -mr-10 -mt-10"></div>
 <div className="relative w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-orange-100 dark:border-slate-700 mb-6 group-hover:scale-110 group-hover:bg-red-600 group-hover:border-red-600 transition-all duration-300 shadow-sm">
 <ShieldCheck className="w-7 h-7 text-red-600 group-hover:text-white transition-colors" />
 </div>
 <div className="relative">
 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 transition-colors">Strict Proctoring</h3>
 <p className="text-slate-800 dark:text-slate-300 leading-relaxed mb-8">Military-grade lockdown environments. Track tab switching, monitor hardware anomalies, and enforce fullscreen compliance.</p>
 <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
 Explore Feature <ArrowRight className="w-4 h-4" />
 </div>
 </div>
 </div>

 {/* Feature 3 */}
 
 <div data-aos="fade-up" data-aos-delay="300" className="group h-full relative p-8 rounded-3xl bg-[#fefbfa] dark:bg-slate-900 border border-orange-100 dark:border-slate-800 hover:border-teal-500 hover:shadow-[0_8px_30px_rgb(20,184,166,0.12)] transition-all duration-300 hover:-translate-y-1.5 overflow-hidden cursor-pointer">
 <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -mr-10 -mt-10"></div>
 <div className="relative w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-orange-100 dark:border-slate-700 mb-6 group-hover:scale-110 group-hover:bg-teal-600 group-hover:border-teal-600 transition-all duration-300 shadow-sm">
 <Target className="w-7 h-7 text-teal-600 dark:text-teal-400 group-hover:text-white transition-colors" />
 </div>
 <div className="relative">
 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 transition-colors">Syllabus Tracking</h3>
 <p className="text-slate-800 dark:text-slate-300 leading-relaxed mb-8">Deconstruct massive course curriculums into granular, manageable tasks. Keep candidates completely aligned with test requirements.</p>
 <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
 Explore Feature <ArrowRight className="w-4 h-4" />
 </div>
 </div>
 </div>

 {/* Feature 4 */}
 
 <div data-aos="fade-up" data-aos-delay="400" className="group h-full relative p-8 rounded-3xl bg-[#fefbfa] dark:bg-slate-900 border border-orange-100 dark:border-slate-800 hover:border-blue-500 hover:shadow-[0_8px_30px_rgb(59,130,246,0.12)] transition-all duration-300 hover:-translate-y-1.5 overflow-hidden cursor-pointer">
 <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -mr-10 -mt-10"></div>
 <div className="relative w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-orange-100 dark:border-slate-700 mb-6 group-hover:scale-110 group-hover:bg-blue-600 group-hover:border-blue-600 transition-all duration-300 shadow-sm">
 <LineChart className="w-7 h-7 text-blue-600 dark:text-blue-400 group-hover:text-white transition-colors" />
 </div>
 <div className="relative">
 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 transition-colors">Real-time Analytics</h3>
 <p className="text-slate-800 dark:text-slate-300 leading-relaxed mb-8">Identify knowledge gaps instantly. Our dashboard provides actionable insights down to the specific topic and sub-category.</p>
 <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
 Explore Feature <ArrowRight className="w-4 h-4" />
 </div>
 </div>
 </div>

 {/* Feature 5 */}
 
 <div data-aos="fade-up" data-aos-delay="500" className="group h-full relative p-8 rounded-3xl bg-[#fefbfa] dark:bg-slate-900 border border-orange-100 dark:border-slate-800 hover:border-orange-500 hover:shadow-[0_8px_30px_rgb(249,115,22,0.12)] transition-all duration-300 hover:-translate-y-1.5 overflow-hidden cursor-pointer">
 <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -mr-10 -mt-10"></div>
 <div className="relative w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-orange-100 dark:border-slate-700 mb-6 group-hover:scale-110 group-hover:bg-orange-600 group-hover:border-orange-600 transition-all duration-300 shadow-sm">
 <Handshake className="w-7 h-7 text-orange-600 group-hover:text-white transition-colors" />
 </div>
 <div className="relative">
 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 transition-colors">Collaborative Study</h3>
 <p className="text-slate-800 dark:text-slate-300 leading-relaxed mb-8">Form study groups, share custom flashcards, and compete on leaderboards to drive engagement and completion rates.</p>
 <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
 Explore Feature <ArrowRight className="w-4 h-4" />
 </div>
 </div>
 </div>

 {/* Feature 6 */}
 
 <div data-aos="fade-up" data-aos-delay="600" className="group h-full relative p-8 rounded-3xl bg-[#fefbfa] dark:bg-slate-900 border border-orange-100 dark:border-slate-800 hover:border-orange-500 hover:shadow-[0_8px_30px_rgb(16,185,129,0.12)] transition-all duration-300 hover:-translate-y-1.5 overflow-hidden cursor-pointer">
 <div className="absolute top-0 right-0 w-32 h-32 bg-slate-50 rounded-full blur-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 -mr-10 -mt-10"></div>
 <div className="relative w-14 h-14 bg-white dark:bg-slate-800 rounded-2xl flex items-center justify-center border border-orange-100 dark:border-slate-700 mb-6 group-hover:scale-110 group-hover:bg-emerald-600 group-hover:border-emerald-600 transition-all duration-300 shadow-sm">
 <Users className="w-7 h-7 text-emerald-600 dark:text-emerald-400 group-hover:text-white transition-colors" />
 </div>
 <div className="relative">
 <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3 transition-colors">Role-based Access</h3>
 <p className="text-slate-800 dark:text-slate-300 leading-relaxed mb-8">Granular permissions for administrators, educators, and students. Integrate seamlessly with your existing SSO provider.</p>
 <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300">
 Explore Feature <ArrowRight className="w-4 h-4" />
 </div>
 </div>
 </div>
 </div>
 </div>
 </section>
 </main>

 {/* Metrics & Logos Animation */}
 
 {/* Workflow Section */}
 <section className="py-24 bg-transparent border-t border-slate-200 dark:border-slate-800 relative">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
 <div className="text-center max-w-3xl mx-auto mb-20" data-aos="fade-up">
 <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Streamlined from start to finish.</h2>
 <p className="text-slate-800 dark:text-slate-300 text-lg leading-relaxed italic">A completely frictionless experience for administrators and candidates alike.</p>
 </div>
 
 <div className="grid grid-cols-1 md:grid-cols-4 gap-8 relative">
 {/* Connecting Line */}
 <div className="hidden md:block absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-transparent via-emerald-200 dark:via-emerald-800/60 to-transparent -translate-y-1/2 z-0"></div>
 
 {/* Step 1 */}
 <div className="relative bg-[#f8faff] dark:bg-slate-900 p-8 rounded-3xl border border-indigo-100 dark:border-slate-800 hover:border-indigo-200 dark:hover:border-indigo-700 shadow-sm z-10 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:bg-[#edf2fc] dark:hover:bg-slate-800/90 group cursor-pointer" data-aos="fade-up" data-aos-delay="100">
 <div className="text-5xl font-black text-slate-900/10 dark:text-white/10 absolute top-4 right-4 z-0 transition-transform duration-300 group-hover:scale-110 group-hover:text-slate-900/20 dark:group-hover:text-white/20">01</div>
 <div className="relative z-10">
 <div className="w-12 h-12 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 rounded-2xl flex items-center justify-center mb-6 border border-indigo-100 dark:border-indigo-900/50">
 <UploadCloud className="w-6 h-6" />
 </div>
 <h4 className="text-xl font-bold text-[#0f766e] dark:text-teal-400 mb-3">Upload Material</h4>
 <p className="text-sm text-slate-800 dark:text-slate-300 leading-relaxed">Ingest any PDF, document, or presentation. Our system instantly parses the data.</p>
 </div>
 </div>

 {/* Step 2 */}
 <div className="relative bg-[#fffafa] dark:bg-slate-900 p-8 rounded-3xl border border-rose-100 dark:border-slate-800 hover:border-rose-200 dark:hover:border-rose-700 shadow-sm z-10 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:bg-[#fff0f2] dark:hover:bg-slate-800/90 group cursor-pointer" data-aos="fade-up" data-aos-delay="200">
 <div className="text-5xl font-black text-slate-900/10 dark:text-white/10 absolute top-4 right-4 z-0 transition-transform duration-300 group-hover:scale-110 group-hover:text-slate-900/20 dark:group-hover:text-white/20">02</div>
 <div className="relative z-10">
 <div className="w-12 h-12 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 rounded-2xl flex items-center justify-center mb-6 border border-rose-100 dark:border-rose-900/50">
 <Cpu className="w-6 h-6" />
 </div>
 <h4 className="text-xl font-bold text-[#0f766e] dark:text-teal-400 mb-3">AI Generation</h4>
 <p className="text-sm text-slate-800 dark:text-slate-300 leading-relaxed">Advanced LLMs generate rigorous, multi-format exam questions from your material.</p>
 </div>
 </div>

 {/* Step 3 */}
 <div className="relative bg-[#f5fbf9] dark:bg-slate-900 p-8 rounded-3xl border border-teal-100 dark:border-slate-800 hover:border-teal-200 dark:hover:border-teal-700 shadow-sm z-10 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:bg-[#e6f7f0] dark:hover:bg-slate-800/90 group cursor-pointer" data-aos="fade-up" data-aos-delay="300">
 <div className="text-5xl font-black text-slate-900/10 dark:text-white/10 absolute top-4 right-4 z-0 transition-transform duration-300 group-hover:scale-110 group-hover:text-slate-900/20 dark:group-hover:text-white/20">03</div>
 <div className="relative z-10">
 <div className="w-12 h-12 bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400 rounded-2xl flex items-center justify-center mb-6 border border-teal-100 dark:border-teal-900/50">
 <Laptop className="w-6 h-6" />
 </div>
 <h4 className="text-xl font-bold text-[#0f766e] dark:text-teal-400 mb-3">Secure Testing</h4>
 <p className="text-sm text-slate-800 dark:text-slate-300 leading-relaxed">Candidates take the exam in a military-grade, fully proctored lockdown environment.</p>
 </div>
 </div>

 {/* Step 4 */}
 <div className="relative bg-[#fffdf5] dark:bg-slate-900 p-8 rounded-3xl border border-amber-100 dark:border-slate-800 hover:border-amber-200 dark:hover:border-amber-700 shadow-sm z-10 transition-all duration-300 hover:-translate-y-2 hover:shadow-xl hover:bg-[#fff6d6] dark:hover:bg-slate-800/90 group cursor-pointer" data-aos="fade-up" data-aos-delay="400">
 <div className="text-5xl font-black text-slate-900/10 dark:text-white/10 absolute top-4 right-4 z-0 transition-transform duration-300 group-hover:scale-110 group-hover:text-slate-900/20 dark:group-hover:text-white/20">04</div>
 <div className="relative z-10">
 <div className="w-12 h-12 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 rounded-2xl flex items-center justify-center mb-6 border border-amber-100 dark:border-amber-900/50">
 <LineChart className="w-6 h-6" />
 </div>
 <h4 className="text-xl font-bold text-[#0f766e] dark:text-teal-400 mb-3">Instant Analytics</h4>
 <p className="text-sm text-slate-800 dark:text-slate-300 leading-relaxed">Receive real-time insights, knowledge gap analysis, and comprehensive reports.</p>
 </div>
 </div>
 </div>
 </div>
 </section>


 {/* Metrics & Logos Animation */}
 <MetricsSection />


 
 {/* Product Suite Sticky Ladder */}
 <section className="py-16 sm:py-24 md:py-32 bg-transparent border-t border-slate-200 dark:border-slate-800 relative">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="text-center max-w-3xl mx-auto mb-12 sm:mb-20 md:mb-32" data-aos="fade-up">
 <h2 className="text-2xl sm:text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-4 sm:mb-6 tracking-tight">The Complete ExamTrack Suite</h2>
 <p className="text-slate-800 dark:text-slate-300 text-base sm:text-lg leading-relaxed italic">Five powerful products designed to integrate seamlessly into a single, unified enterprise platform.</p>
 </div>
 
 <div className="relative w-full max-w-5xl mx-auto pb-8 sm:pb-16 md:pb-32">
 
 {/* Card 1 */}
 <a href="https://gcw-lms.vercel.app/" target="_blank" rel="noopener noreferrer" className="block group md:sticky md:top-24 z-10 mb-8 md:mb-12 bg-[#ecfdf5] dark:bg-[#0b1f1c] rounded-3xl md:rounded-[2.5rem] p-6 sm:p-8 md:p-14 shadow-xl md:shadow-2xl border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-700 flex flex-col md:flex-row items-center gap-6 md:gap-12 transition-all hover:scale-[1.01] cursor-pointer">
 <div className="w-full md:w-1/2">
 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 text-xs font-bold uppercase tracking-widest mb-4 sm:mb-6 border border-emerald-200 dark:border-emerald-800/60">LMS Portal</div>
 <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 sm:mb-6 group-hover:text-emerald-700 dark:group-hover:text-emerald-300 transition-colors">Genz Career Wing</h3>
 <p className="text-base sm:text-lg text-slate-800 dark:text-slate-300 leading-relaxed mb-6 sm:mb-8 italic">A next-generation LMS portal built for modern learners and institutions. Deliver structured courses, interactive lecture modules, assignments, and guided career tracks from a single unified workspace.</p>
 <ul className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
 <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0"/> <span className="text-slate-700 dark:text-slate-300 font-medium">Structured Course & Lecture Delivery</span></li>
 <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0"/> <span className="text-slate-700 dark:text-slate-300 font-medium">Real-time Student Progression Tracking</span></li>
 </ul>
 <div className="inline-flex items-center gap-2 text-sm font-bold text-emerald-700 dark:text-emerald-300 group-hover:gap-3 transition-all">
 Launch Genz Career Wing <ExternalLink className="w-4 h-4" />
 </div>
 </div>
 <div className="w-full md:w-1/2 relative h-[200px] sm:h-[250px] md:h-[350px] rounded-2xl md:rounded-3xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800 ">
 <img src="https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&q=80&w=800" alt="EXAMTRACK.Tasks" className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
 </div>
 </a>

 {/* Card 2 */}
 <a href="https://careersync-delta.vercel.app/" target="_blank" rel="noopener noreferrer" className="block group md:sticky md:top-32 z-20 mb-8 md:mb-12 bg-[#eef2ff] dark:bg-[#11152c] rounded-3xl md:rounded-[2.5rem] p-6 sm:p-8 md:p-14 shadow-xl md:shadow-2xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 dark:hover:border-indigo-700 flex flex-col md:flex-row-reverse items-center gap-6 md:gap-12 transition-all hover:scale-[1.01] cursor-pointer">
 <div className="w-full md:w-1/2">
 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-widest mb-4 sm:mb-6 border border-indigo-200 dark:border-indigo-800/60">Collaboration & Placement</div>
 <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 sm:mb-6 group-hover:text-indigo-700 dark:group-hover:text-indigo-300 transition-colors">CareerSync</h3>
 <p className="text-base sm:text-lg text-slate-800 dark:text-slate-300 leading-relaxed mb-6 sm:mb-8 italic">An integrated Academia-Industry Collaboration and Placement Portal connecting campuses with leading employers. Coordinate hiring drives, internships, corporate mentorship, and recruiter workflows effortlessly.</p>
 <ul className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
 <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0"/> <span className="text-slate-700 dark:text-slate-300 font-medium">Campus Placement & Internship Drives</span></li>
 <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-indigo-500 shrink-0"/> <span className="text-slate-700 dark:text-slate-300 font-medium">Direct Academia-Industry Partnerships</span></li>
 </ul>
 <div className="inline-flex items-center gap-2 text-sm font-bold text-indigo-700 dark:text-indigo-300 group-hover:gap-3 transition-all">
 Launch CareerSync <ExternalLink className="w-4 h-4" />
 </div>
 </div>
 <div className="w-full md:w-1/2 relative h-[200px] sm:h-[250px] md:h-[350px] rounded-2xl md:rounded-3xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800 ">
 <img src="https://images.unsplash.com/photo-1620712943543-bcc4688e7485?auto=format&fit=crop&q=80&w=800" alt="EXAMTRACK.GenAI" className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
 </div>
 </a>

 {/* Card 3 */}
 <a href="https://exam-track-nine.vercel.app/" target="_blank" rel="noopener noreferrer" className="block group md:sticky md:top-40 z-30 mb-8 md:mb-12 bg-[#fff1f2] dark:bg-[#221017] rounded-3xl md:rounded-[2.5rem] p-6 sm:p-8 md:p-14 shadow-xl md:shadow-2xl border border-slate-200 dark:border-slate-800 hover:border-rose-400 dark:hover:border-rose-700 flex flex-col md:flex-row items-center gap-6 md:gap-12 transition-all hover:scale-[1.01] cursor-pointer">
 <div className="w-full md:w-1/2">
 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 text-xs font-bold uppercase tracking-widest mb-4 sm:mb-6 border border-rose-200 dark:border-rose-800/60">Examination System</div>
 <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 sm:mb-6 group-hover:text-rose-700 dark:group-hover:text-rose-300 transition-colors">Exam Track</h3>
 <p className="text-base sm:text-lg text-slate-800 dark:text-slate-300 leading-relaxed mb-6 sm:mb-8 italic">An end-to-end Examination Management System designed for academic and competitive rigor. Orchestrate AI question authoring, proctored assessments, automated grading, and detailed performance reporting.</p>
 <ul className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
 <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-rose-500 shrink-0"/> <span className="text-slate-700 dark:text-slate-300 font-medium">AI Assessments & Proctored Lockdown</span></li>
 <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-rose-500 shrink-0"/> <span className="text-slate-700 dark:text-slate-300 font-medium">Instant Evaluation & Scorecards</span></li>
 </ul>
 <div className="inline-flex items-center gap-2 text-sm font-bold text-rose-700 dark:text-rose-300 group-hover:gap-3 transition-all">
 Launch Exam Track <ExternalLink className="w-4 h-4" />
 </div>
 </div>
 <div className="w-full md:w-1/2 relative h-[200px] sm:h-[250px] md:h-[350px] rounded-2xl md:rounded-3xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800 ">
 <img src="https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&q=80&w=800" alt="EXAMTRACK.Secure" className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
 </div>
 </a>

 {/* Card 4 */}
 <a href="https://findwise-desk.vercel.app/login" target="_blank" rel="noopener noreferrer" className="block group md:sticky md:top-48 z-40 mb-8 md:mb-12 bg-[#eff6ff] dark:bg-[#0e1a2b] rounded-3xl md:rounded-[2.5rem] p-6 sm:p-8 md:p-14 shadow-xl md:shadow-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-700 flex flex-col md:flex-row-reverse items-center gap-6 md:gap-12 transition-all hover:scale-[1.01] cursor-pointer">
 <div className="w-full md:w-1/2">
 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300 text-xs font-bold uppercase tracking-widest mb-4 sm:mb-6 border border-blue-200 dark:border-blue-800/60">AI Equity Research Agent</div>
 <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 sm:mb-6 group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">Findwise</h3>
 <p className="text-base sm:text-lg text-slate-800 dark:text-slate-300 leading-relaxed mb-6 sm:mb-8 italic">An intelligent AI Equity Research Agent built to analyze financial filings, market fundamentals, and sector dynamics at speed. Surface institutional-grade equity insights and valuation briefs in seconds.</p>
 <ul className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
 <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0"/> <span className="text-slate-700 dark:text-slate-300 font-medium">Automated Financial & Filing Analysis</span></li>
 <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-blue-500 shrink-0"/> <span className="text-slate-700 dark:text-slate-300 font-medium">Real-time Equity & Market Intelligence</span></li>
 </ul>
 <div className="inline-flex items-center gap-2 text-sm font-bold text-blue-700 dark:text-blue-300 group-hover:gap-3 transition-all">
 Launch Findwise <ExternalLink className="w-4 h-4" />
 </div>
 </div>
 <div className="w-full md:w-1/2 relative h-[200px] sm:h-[250px] md:h-[350px] rounded-2xl md:rounded-3xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800 ">
 <img src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800" alt="EXAMTRACK.Monitor" className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500" />
 </div>
 </a>

 {/* Card 5 */}
 <div className="md:sticky md:top-56 z-50 mb-6 md:mb-10 bg-[#fffbeb] dark:bg-[#1f190b] rounded-3xl md:rounded-[2.5rem] p-6 sm:p-8 md:p-14 shadow-xl md:shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col md:flex-row items-center gap-6 md:gap-12 transition-all">
 <div className="w-full md:w-1/2">
 <div className="flex flex-wrap items-center gap-2 mb-4 sm:mb-6">
 <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 text-xs font-bold uppercase tracking-widest border border-amber-200 dark:border-amber-800/60">Skill & Employment Portal</div>
 <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-200/80 dark:bg-amber-900/60 text-amber-900 dark:text-amber-200 text-xs font-bold uppercase tracking-widest border border-amber-300 dark:border-amber-700/60">
 <Clock className="w-3.5 h-3.5" /> Coming Soon
 </div>
 </div>
 <h3 className="text-2xl sm:text-3xl md:text-4xl font-black text-slate-900 dark:text-white mb-4 sm:mb-6">SkillServe</h3>
 <p className="text-base sm:text-lg text-slate-800 dark:text-slate-300 leading-relaxed mb-6 sm:mb-8 italic">A unified Skill Management and Employment Portal bridging competency development with career opportunities. Map learner capabilities, validate job readiness, and connect verified talent with hiring teams.</p>
 <ul className="space-y-3 sm:space-y-4 mb-6 sm:mb-8">
 <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0"/> <span className="text-slate-700 dark:text-slate-300 font-medium">Skill Matrix & Competency Verification</span></li>
 <li className="flex items-center gap-3"><CheckCircle2 className="w-5 h-5 text-amber-500 shrink-0"/> <span className="text-slate-700 dark:text-slate-300 font-medium">Verified Talent-to-Job Matching</span></li>
 </ul>
 </div>
 <div className="w-full md:w-1/2 relative h-[200px] sm:h-[250px] md:h-[350px] rounded-2xl md:rounded-3xl overflow-hidden shadow-inner border border-slate-200 dark:border-slate-800 ">
 <img src="https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&q=80&w=800" alt="EXAMTRACK.Sync" className="object-cover w-full h-full" />
 </div>
 </div>

 </div>
 </div>
 </section>

{/* Testimonials Section */}
 <section className="py-24 bg-transparent border-t border-slate-200 dark:border-slate-800 relative">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
 <div className="text-center max-w-3xl mx-auto mb-20" data-aos="fade-up">
 <h2 className="text-3xl md:text-5xl font-black text-slate-900 dark:text-white mb-6 tracking-tight">Trusted by institutions worldwide.</h2>
 <p className="text-slate-800 dark:text-slate-300 text-lg leading-relaxed italic">See how ExamTrack is transforming educational outcomes at scale.</p>
 </div>
 
 <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
 {/* Testimonial 1 */}
 <div className="bg-white/80 dark:bg-slate-900/70 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:border-blue-200 dark:hover:border-blue-800 cursor-default group" data-aos="fade-up" data-aos-delay="100">
 <Quote className="absolute top-8 right-8 w-12 h-12 text-slate-200 dark:text-slate-800" />
 <div className="flex items-center gap-1 mb-6">
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 </div>
 <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed mb-8 relative z-10">
 "The AI mock generation completely changed our preparation strategy. What used to take our faculty weeks now happens instantaneously. The accuracy is astounding."
 </p>
 <div className="flex items-center gap-4">
 <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/70 flex items-center justify-center text-emerald-600 dark:text-emerald-400 font-bold text-xl">
 S
 </div>
 <div>
 <div className="font-bold text-slate-900 dark:text-white ">Dr. Sarah Jenkins</div>
 <div className="text-sm text-slate-700 dark:text-slate-400 ">Dean of Engineering, Tech U</div>
 </div>
 </div>
 </div>

 {/* Testimonial 2 */}
 <div className="bg-white/80 dark:bg-slate-900/70 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:border-blue-200 dark:hover:border-blue-800 cursor-default group" data-aos="fade-up" data-aos-delay="200">
 <Quote className="absolute top-8 right-8 w-12 h-12 text-slate-200 dark:text-slate-800" />
 <div className="flex items-center gap-1 mb-6">
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 </div>
 <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed mb-8 relative z-10">
 "The proctoring engine is incredibly robust. We deployed ExamTrack to 10,000 remote candidates globally without a single major technical hitch."
 </p>
 <div className="flex items-center gap-4">
 <div className="w-12 h-12 rounded-full bg-blue-100 dark:bg-blue-950/70 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-xl">
 M
 </div>
 <div>
 <div className="font-bold text-slate-900 dark:text-white ">Marcus Chen</div>
 <div className="text-sm text-slate-700 dark:text-slate-400 ">Director of Certification, AWS</div>
 </div>
 </div>
 </div>

 {/* Testimonial 3 */}
 <div className="bg-white/80 dark:bg-slate-900/70 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm relative transition-all duration-300 hover:-translate-y-2 hover:shadow-2xl hover:border-blue-200 dark:hover:border-blue-800 cursor-default group" data-aos="fade-up" data-aos-delay="300">
 <Quote className="absolute top-8 right-8 w-12 h-12 text-slate-200 dark:text-slate-800" />
 <div className="flex items-center gap-1 mb-6">
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
 </div>
 <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed mb-8 relative z-10">
 "Syllabus tracking has finally given us visibility into student progress. It integrates seamlessly into our LMS and provides exactly the data we need."
 </p>
 <div className="flex items-center gap-4">
 <div className="w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-950/70 flex items-center justify-center text-rose-600 dark:text-rose-400 font-bold text-xl">
 E
 </div>
 <div>
 <div className="font-bold text-slate-900 dark:text-white ">Elena Rodriguez</div>
 <div className="text-sm text-slate-700 dark:text-slate-400 ">Chief Learning Officer, Pearson</div>
 </div>
 </div>
 </div>
 </div>
 </div>
 </section>


 {/* Student Achievers Section */}
 <StudentAchievers />

 {/* Support Section */}
 <section className="py-16 sm:py-24 bg-transparent relative">
 <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
 
 <div data-aos="fade-up" className="bg-pink-50 dark:bg-slate-900 rounded-3xl md:rounded-[40px] p-6 sm:p-10 md:p-16 flex flex-col md:flex-row items-center gap-8 md:gap-12 lg:gap-20 shadow-sm border border-pink-200 dark:border-pink-900/50 transition-all duration-300 hover:-translate-y-1.5 hover:border-pink-500 hover:shadow-[0_8px_30px_rgba(236,72,153,0.15)]">
 
 {/* Left: Illustration */}
 <div className="w-full md:w-5/12 flex justify-center shrink-0">
 <div className="relative">
 <div className="w-40 h-40 sm:w-56 sm:h-56 bg-pink-50 dark:bg-slate-800 rounded-full shadow-lg flex items-center justify-center border-4 border-pink-200 dark:border-pink-900/60">
 <Bot className="w-20 h-20 sm:w-28 sm:h-28 text-[#0f766e] dark:text-teal-400" />
 </div>
 <div className="absolute -bottom-3 -right-3 sm:-bottom-4 sm:-right-4 bg-pink-50 dark:bg-slate-800 p-3 sm:p-4 rounded-full shadow-xl border border-pink-200 dark:border-pink-900/60">
 <MessageSquare className="w-6 h-6 sm:w-8 sm:h-8 text-[#0f766e] dark:text-teal-400 fill-emerald-50 dark:fill-teal-950" />
 </div>
 </div>
 </div>
 
 {/* Right: Content */}
 <div className="w-full md:w-7/12 text-center md:text-left">
 <div className="text-[11px] font-extrabold text-[#059669] dark:text-emerald-400 tracking-[0.2em] uppercase mb-4">
 Support
 </div>
 <h2 className="text-2xl sm:text-3xl md:text-[40px] font-extrabold text-[#0a1526] dark:text-white leading-[1.15] mb-5 tracking-tight">
 Built by integration engineers.<br/>Supported by them, too.
 </h2>
 <p className="text-[#4b5563] dark:text-slate-300 text-sm sm:text-base md:text-lg mb-8 leading-relaxed">
 Meet Astro, the friendly face of EXAMTRACK support. When something needs attention, you reach the people who actually built the product, not a ticket queue. Real engineers, real answers, usually the same day.
 </p>
 <Link href="/contact" className="inline-flex items-center gap-2 bg-[#0f766e] hover:bg-[#0d9488] text-white px-7 py-3 rounded-full font-bold text-[15px] transition-colors shadow-md">
 Talk to our team <ArrowRight className="w-4 h-4" />
 </Link>
 </div>

 </div>
 </div>
 </section>

 <footer className="bg-[#fcfaf5] dark:bg-[#020817] pt-14 sm:pt-20 pb-8 border-t-[6px] border-teal-600">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-8 mb-12 sm:mb-16">
 
 {/* Column 1: Brand & Contact */}
 <div className="col-span-1 sm:col-span-2 lg:col-span-2 flex flex-col sm:pr-8">
 <div className="flex items-center gap-2 mb-6">
 <BookOpen className="w-6 h-6 text-emerald-400" />
 <div className="font-black text-xl tracking-wide flex items-center justify-center">
 <span className="text-blue-500">Exam</span><span className="text-purple-500">Track</span>
 </div>
 </div>
 <p className="text-slate-800 dark:text-slate-300 text-[15px] leading-relaxed mb-8">
 The world's leading Exam Preparation Experience Platform. Built by engineers, designed for educators, and trusted by global institutions.
 </p>
 <div className="flex gap-4 mb-8">
 <a href="#" className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center hover:bg-emerald-500 hover:text-slate-900 dark:hover:text-white dark:text-white transition-colors text-slate-800 dark:text-slate-300">
 <MessageCircle className="w-4 h-4" />
 </a>
 <a href="#" className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center hover:bg-emerald-500 hover:text-slate-900 dark:hover:text-white dark:text-white transition-colors text-slate-800 dark:text-slate-300">
 <Globe className="w-4 h-4" />
 </a>
 <a href="#" className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800 flex items-center justify-center hover:bg-emerald-500 hover:text-slate-900 dark:hover:text-white dark:text-white transition-colors text-slate-800 dark:text-slate-300">
 <Mail className="w-4 h-4" />
 </a>
 </div>
 </div>
 
 {/* Column 2: Products */}
 <div className="col-span-1">
 <h4 className="text-[13px] font-bold text-blue-900 dark:text-blue-300 tracking-widest uppercase mb-6">Products</h4>
 <ul className="space-y-4 text-[15px] font-medium text-slate-800 dark:text-slate-300">
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>EXAMTRACK.Tasks</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>EXAMTRACK.Monitor</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>EXAMTRACK.GenAI</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>EXAMTRACK.Secure</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>EXAMTRACK.DataFlow</Link></li>
 </ul>
 </div>

 {/* Column 3: Solutions */}
 <div className="col-span-1">
 <h4 className="text-[13px] font-bold text-blue-900 dark:text-blue-300 tracking-widest uppercase mb-6">Solutions</h4>
 <ul className="space-y-4 text-[15px] font-medium text-slate-800 dark:text-slate-300">
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Higher Education</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Corporate Training</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>K-12 Institutes</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Certification Bodies</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Go-Live Support</Link></li>
 </ul>
 </div>

 {/* Column 4: Resources */}
 <div className="col-span-1">
 <h4 className="text-[13px] font-bold text-blue-900 dark:text-blue-300 tracking-widest uppercase mb-6">Resources</h4>
 <ul className="space-y-4 text-[15px] font-medium text-slate-800 dark:text-slate-300">
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>API Documentation</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Engineering Blog</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Case Studies</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Webinars & Events</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Security & Trust</Link></li>
 </ul>
 </div>

 {/* Column 5: Company */}
 <div className="col-span-1">
 <h4 className="text-[13px] font-bold text-blue-900 dark:text-blue-300 tracking-widest uppercase mb-6">Company</h4>
 <ul className="space-y-4 text-[15px] font-medium text-slate-800 dark:text-slate-300">
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>About Us</Link></li>
 <li><Link href="/careers" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Careers</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Press & Media</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Partner Network</Link></li>
 <li><Link href="#" className="group inline-flex items-center hover:text-emerald-400 hover:drop-shadow-[0_0_8px_rgba(52,211,153,0.8)] transition-all duration-300"><span className="opacity-0 -ml-3 w-0 overflow-hidden group-hover:w-4 group-hover:mr-1 group-hover:opacity-100 group-hover:ml-0 transition-all duration-300 text-blue-900 dark:text-blue-300">&rarr;</span>Contact Sales</Link></li>
 </ul>
 </div>
 
 </div>
 
 {/* Bottom Bar */}
          <div className="w-full flex flex-col md:flex-row justify-between items-center text-center md:text-left pt-8 border-t border-slate-300 dark:border-slate-700 gap-4">
            <div className="text-[13px] text-slate-800 dark:text-slate-300 font-medium">
              &copy; 2026 EXAMTRACK GmbH. All rights reserved.
            </div>
            <div className="flex flex-wrap justify-center gap-3 sm:gap-4 text-[13px] text-emerald-600 dark:text-emerald-400 font-medium">
              <span className="cursor-pointer hover:text-emerald-400 transition-colors">Imprint</span>
              <span className="text-slate-800 dark:text-slate-300 hidden sm:inline">&bull;</span>
              <span className="cursor-pointer hover:text-emerald-400 transition-colors">Terms of Service</span>
              <span className="text-slate-800 dark:text-slate-300 hidden sm:inline">&bull;</span>
              <span className="cursor-pointer hover:text-emerald-400 transition-colors">Privacy Policy</span>
              <span className="text-slate-800 dark:text-slate-300 hidden sm:inline">&bull;</span>
              <span className="cursor-pointer hover:text-emerald-400 transition-colors">Security</span>
              <span className="text-slate-800 dark:text-slate-300 hidden sm:inline">&bull;</span>
              <span className="cursor-pointer hover:text-emerald-400 transition-colors">Cookie settings</span>
            </div>
          </div>
        </div>
      </footer>
 </div>
 )
}
export default async function HomePage() {
  const session = await getSession();
  const isLoggedIn = !!session?.userId;

  return <LandingPage isLoggedIn={isLoggedIn} />;
}
