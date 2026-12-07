import React from 'react';
import Link from 'next/link';
import { BookOpen, MapPin, Briefcase, ChevronRight, Globe, Zap, Heart, Cpu, Shield, ArrowRight } from 'lucide-react';

export default function CareersPage() {
 const jobs = [
 { title: "Senior Integration Engineer", location: "Remote (EU/US)", type: "Full-time", department: "Engineering" },
 { title: "Product Designer", location: "Berlin, Germany / Hybrid", type: "Full-time", department: "Design" },
 { title: "Customer Success Manager", location: "Remote", type: "Full-time", department: "Customer Success" },
 { title: "Machine Learning Engineer", location: "Remote (US)", type: "Full-time", department: "Engineering" },
 ];

 const benefits = [
 { icon: <Globe className="w-8 h-8 text-blue-500" />, title: "Remote-First", desc: "Work from anywhere in the world. We value output over office hours." },
 { icon: <Zap className="w-8 h-8 text-amber-500" />, title: "Fast-Paced", desc: "We deploy daily and iterate quickly. Your work ships to millions." },
 { icon: <Heart className="w-8 h-8 text-rose-500" />, title: "Health & Wellness", desc: "Comprehensive health coverage and mental wellness stipends." },
 { icon: <Cpu className="w-8 h-8 text-teal-500" />, title: "Top-tier Gear", desc: "Choose your own laptop and get a $1000 home office budget." },
 { icon: <Shield className="w-8 h-8 text-indigo-500" />, title: "Security First", desc: "Help us build the most secure testing infrastructure globally." },
 ];

 return (
 <div className="min-h-screen bg-[#fcfaf5] dark:bg-[#020817] text-slate-900 dark:text-white font-sans">
 <header className="bg-transparent border-b border-slate-200 dark:border-slate-800 sticky top-0 z-50">
 <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 h-20 flex items-center justify-between">
 <Link href="/" className="flex items-center gap-2">
 <BookOpen className="w-7 h-7 text-indigo-950 " />
 <div className="font-black text-2xl tracking-tighter flex items-center justify-center">
 <span className="text-blue-600 dark:text-blue-400 ">Exam</span><span className="text-purple-600 dark:text-purple-400 ">Track</span>
 </div>
 </Link>
 <Link href="/" className="text-sm font-semibold hover:text-teal-600 dark:text-teal-400 transition-colors">
 Back to Home
 </Link>
 </div>
 </header>

 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center">
 <h1 className="text-5xl md:text-7xl font-black mb-6 tracking-tight">Join the team building the future of education.</h1>
 <p className="text-xl text-slate-800 dark:text-slate-300 max-w-3xl mx-auto mb-10 leading-relaxed">
 We are a team of educators and engineers dedicated to transforming how assessments are conducted globally. Come build secure, AI-powered testing tools with us.
 </p>
 <a href="#open-roles" className="inline-flex items-center gap-2 bg-[#0f766e] hover:bg-[#0d9488] text-white px-8 py-4 rounded-full font-bold text-lg transition-colors shadow-lg shadow-teal-500/20">
 View Open Roles <ArrowRight className="w-5 h-5" />
 </a>
 </div>

 <div className="bg-transparent border-y border-slate-200 dark:border-slate-800 py-24">
 <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
 <div className="text-center mb-16">
 <h2 className="text-3xl font-black mb-4">Why ExamTrack?</h2>
 <p className="text-slate-800 dark:text-slate-300 text-lg">We invest heavily in our team so they can focus on building incredible products.</p>
 </div>
 
 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
 {benefits.map((b, i) => (
 <div key={i} className="bg-transparent p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all hover:-translate-y-1">
 <div className="bg-transparent w-16 h-16 rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-slate-100 ">
 {b.icon}
 </div>
 <h3 className="text-xl font-bold mb-3">{b.title}</h3>
 <p className="text-slate-800 dark:text-slate-300 leading-relaxed">{b.desc}</p>
 </div>
 ))}
 </div>
 </div>
 </div>

 <div id="open-roles" className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
 <h2 className="text-3xl font-black mb-10 text-center">Open Positions</h2>
 <div className="space-y-4">
 {jobs.map((job, i) => (
 <div key={i} className="group bg-transparent border border-slate-200 dark:border-slate-800 p-6 rounded-2xl hover:border-teal-500 :border-teal-500 transition-colors flex flex-col md:flex-row md:items-center justify-between cursor-pointer shadow-sm hover:shadow-md">
 <div>
 <div className="text-xs font-bold text-teal-600 dark:text-teal-400 uppercase tracking-widest mb-2">{job.department}</div>
 <h3 className="text-xl font-bold mb-2 group-hover:text-teal-600 dark:text-teal-400 :text-teal-400 transition-colors">{job.title}</h3>
 <div className="flex items-center gap-4 text-sm text-slate-700 dark:text-slate-400 ">
 <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {job.location}</span>
 <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" /> {job.type}</span>
 </div>
 </div>
 <div className="mt-4 md:mt-0 flex items-center gap-2 text-teal-600 dark:text-teal-400 font-semibold">
 Apply Now <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
 </div>
 </div>
 ))}
 </div>
 </div>
 </div>
 );
}
