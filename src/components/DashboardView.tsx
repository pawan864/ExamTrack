"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { BookOpen, Calendar, Trophy, Target, Plus, CheckCircle2, TrendingUp, Sparkles, AlertCircle, Bell } from "lucide-react"
import Link from "next/link"
import { buttonVariants } from "@/components/ui/button"
import { AnnouncementsWidget } from "./dashboard/AnnouncementsWidget"

interface DashboardViewProps {
  preparingCount: number;
  upcomingCount: number;
  appearedCount: number;
  passedCount: number;
  upcomingExams: any[]; 
  progressData: any[];
  userName: string;
  userImage?: string;
  userPhone?: string;
  announcements?: any[];
}

const containerVars: any = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
}

const itemVars: any = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
}

export default function DashboardView({
  preparingCount, upcomingCount, appearedCount, passedCount,
  upcomingExams, progressData, userName, userImage, userPhone, announcements
}: DashboardViewProps) {
  
  const quotes = [
    { en: "Push yourself, because no one else is going to do it for you.", hi: "खुद को आगे बढ़ाएं, क्योंकि कोई और आपके लिए यह नहीं करने वाला है।" },
    { en: "Success is not final, failure is not fatal: it is the courage to continue that counts.", hi: "सफलता अंतिम नहीं है, विफलता घातक नहीं है: जारी रखने का साहस ही मायने रखता है।" },
    { en: "The future depends on what you do today.", hi: "भविष्य इस बात पर निर्भर करता है कि आप आज क्या करते हैं।" },
    { en: "Don't stop when you're tired. Stop when you're done.", hi: "थक जाने पर रुकें नहीं। काम पूरा होने पर रुकें।" },
    { en: "Wake up with determination. Go to bed with satisfaction.", hi: "दृढ़ संकल्प के साथ उठें। संतुष्टि के साथ सो जाएं।" },
    { en: "Believe you can and you're halfway there.", hi: "विश्वास करें कि आप कर सकते हैं और आप आधी मंजिल पार कर चुके हैं।" },
    { en: "Focus on your goal. Don't look in any direction but ahead.", hi: "अपने लक्ष्य पर ध्यान दें। आगे के अलावा किसी भी दिशा में न देखें।" }
  ];
  
  const [lang, setLang] = useState<"en" | "hi">("en");
  const [quoteIndex, setQuoteIndex] = useState(0);

  useEffect(() => {
    const day = Math.floor(Date.now() / 86400000);
    setQuoteIndex(day % quotes.length);
    
    const interval = setInterval(() => {
      setLang(prev => prev === "en" ? "hi" : "en");
    }, 6000);
    return () => clearInterval(interval);
  }, [quotes.length]);

  return (
    <motion.div variants={containerVars} initial="hidden" animate="show" className="space-y-6 sm:space-y-8 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <motion.div variants={itemVars} className="flex flex-col md:flex-row md:justify-between md:items-center gap-5 sm:gap-6 bg-gradient-to-br from-indigo-500/10 via-purple-500/10 to-fuchsia-500/10 dark:from-indigo-900/40 dark:via-purple-900/40 dark:to-fuchsia-900/40 backdrop-blur-xl p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-3xl border border-white/40 dark:border-white/10 shadow-sm relative overflow-hidden">
        {/* Decorative AI Glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-fuchsia-500/20 blur-[80px] rounded-full -mr-20 -mt-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/20 blur-[60px] rounded-full -ml-10 -mb-10 pointer-events-none"></div>
        
        <div className="relative z-10 flex-1 w-full flex flex-col justify-center min-h-[84px]">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-700 dark:text-indigo-300 text-xs font-bold uppercase tracking-widest mb-3 sm:mb-4 w-max shadow-sm border border-indigo-200/50 dark:border-indigo-800/50">
             <Sparkles className="w-3.5 h-3.5" /> AI Daily Motivation
          </div>
          
          <div className="relative w-full min-h-[76px] sm:min-h-[56px]">
            <AnimatePresence mode="wait">
              {lang === "en" ? (
                <motion.h2 
                  key="en"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.5 }}
                  className="text-lg sm:text-xl md:text-2xl font-black tracking-tight text-slate-800 dark:text-white leading-snug"
                >
                  "{quotes[quoteIndex].en}"
                </motion.h2>
              ) : (
                <motion.h2 
                  key="hi"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.5 }}
                  className="text-lg sm:text-xl md:text-2xl font-black tracking-tight text-slate-800 dark:text-white leading-snug"
                >
                  "{quotes[quoteIndex].hi}"
                </motion.h2>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="relative z-10 shrink-0 flex flex-row md:flex-col items-center justify-start md:justify-center gap-3 md:gap-1.5 bg-white/40 dark:bg-slate-900/50 p-3.5 sm:p-4 rounded-2xl sm:rounded-3xl shadow-sm border border-white/40 dark:border-white/10 backdrop-blur-sm min-w-[140px]">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 border-indigo-200 dark:border-indigo-800 shrink-0 shadow-sm">
            {userImage ? (
              <img src={userImage} alt={userName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center text-indigo-700 dark:text-indigo-300 font-bold text-xl">
                {userName.charAt(0)}
              </div>
            )}
          </div>
          <div className="flex flex-col items-start md:items-center text-left md:text-center min-w-0">
            <span className="font-extrabold text-slate-800 dark:text-white leading-tight truncate max-w-full">{userName}</span>
            <span className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold tracking-wide truncate max-w-full">{userPhone}</span>
          </div>
        </div>
      </motion.div>

      {/* Metrics Grid */}
      <motion.div variants={containerVars} className="grid gap-3 sm:gap-4 md:gap-6 grid-cols-2 lg:grid-cols-4">
        {[
          { title: "Preparing For", count: preparingCount, icon: BookOpen, color: "text-blue-500", bg: "bg-blue-500/10" },
          { title: "Upcoming Exams", count: upcomingCount, icon: Calendar, color: "text-amber-500", bg: "bg-amber-500/10" },
          { title: "Exams Appeared", count: appearedCount, icon: CheckCircle2, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { title: "Exams Passed", count: passedCount, icon: Trophy, color: "text-indigo-500", bg: "bg-indigo-500/10" },
        ].map((metric, i) => (
          <motion.div key={i} variants={itemVars}>
            <Card className="border-0 shadow-md bg-white dark:bg-slate-950 overflow-hidden group hover:shadow-lg transition-all duration-300">
              <CardContent className="p-4 sm:p-6">
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl ${metric.bg} flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <metric.icon className={`w-5 h-5 sm:w-6 sm:h-6 ${metric.color}`} />
                  </div>
                  <TrendingUp className="w-4 h-4 text-slate-300 dark:text-slate-700" />
                </div>
                <div className="space-y-1">
                  <h3 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">{metric.count}</h3>
                  <p className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">{metric.title}</p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </motion.div>

      {/* Complex Data Layout */}
      <div className="grid gap-6 md:grid-cols-12">
        
        {/* Left Column - Upcoming Deadlines */}
        <motion.div variants={itemVars} className="md:col-span-7">
          <Card className="h-full border-0 shadow-md bg-white dark:bg-slate-950">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl flex items-center gap-2"><Calendar className="w-5 h-5 text-emerald-500"/> Upcoming Schedule</CardTitle>
              <CardDescription>Your exams and deadlines for the next few months.</CardDescription>
            </CardHeader>
            <CardContent>
              {upcomingExams.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-center bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                  <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4">
                    <Calendar className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">No upcoming exams</h3>
                  <p className="text-slate-500 max-w-sm mb-6">You have a clear schedule. Add an exam to start tracking your journey.</p>
                  <Link href="/exams/new" className={buttonVariants({ variant: "default" })}>
                    Add Exam
                  </Link>
                </div>
              ) : (
                <div className="space-y-4">
                  {upcomingExams.map((exam) => (
                    <div key={exam._id} className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900 border border-transparent hover:border-slate-200 dark:hover:border-slate-800 transition-all">
                      <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-white dark:bg-slate-950 rounded-xl shadow-sm flex flex-col items-center justify-center border border-slate-100 dark:border-slate-800 shrink-0">
                          <span className="text-xs font-bold text-slate-500 uppercase">{new Date(exam.examDate).toLocaleDateString("en-US", { month: "short" })}</span>
                          <span className="text-sm font-black text-slate-900 dark:text-white">{new Date(exam.examDate).getDate()}</span>
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-900 dark:text-white text-base group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">{exam.name}</h4>
                          <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500">
                            {exam.category && <span className="flex items-center gap-1"><Target className="w-3.5 h-3.5"/>{exam.category}</span>}
                            {exam.applicationDeadline && (
                              <span className="flex items-center gap-1 text-rose-500 dark:text-rose-400 font-medium">
                                <AlertCircle className="w-3.5 h-3.5"/> App: {new Date(exam.applicationDeadline).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 sm:mt-0 flex sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                        <Badge variant={exam.status === "UPCOMING" ? "default" : "secondary"} className={exam.status === "UPCOMING" ? "bg-amber-500 hover:bg-amber-600" : ""}>
                          {exam.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Column - Preparation Progress */}
        <motion.div variants={itemVars} className="md:col-span-5">
          <Card className="h-full border-0 shadow-md bg-white dark:bg-slate-950">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl flex items-center gap-2"><Target className="w-5 h-5 text-indigo-500"/> Active Progress</CardTitle>
              <CardDescription>Syllabus completion rates.</CardDescription>
            </CardHeader>
            <CardContent>
              {progressData.length === 0 ? (
                 <div className="text-center py-10 px-4">
                  <div className="w-16 h-16 bg-slate-50 dark:bg-slate-900 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Target className="w-8 h-8 text-slate-300" />
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-sm">Add subjects and topics to your exams to visualize your preparation progress here.</p>
               </div>
              ) : (
                <div className="space-y-6">
                  {progressData.map((exam) => (
                    <div key={exam.id} className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-bold text-slate-800 dark:text-slate-200 line-clamp-1 mr-4">{exam.name}</span>
                        <span className="font-black text-indigo-600 dark:text-indigo-400">{exam.percent}%</span>
                      </div>
                      <div className="relative w-full h-3 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }} 
                          animate={{ width: `${exam.percent}%` }} 
                          transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                          className={`absolute top-0 left-0 h-full rounded-full ${exam.percent === 100 ? "bg-emerald-500" : "bg-gradient-to-r from-indigo-500 to-blue-500"}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

      </div>

      {/* Announcements Row */}
      {announcements && announcements.length > 0 && (
        <motion.div variants={itemVars} className="mt-6">
          <AnnouncementsWidget announcements={announcements} role="student" />
        </motion.div>
      )}
    </motion.div>
  )
}

