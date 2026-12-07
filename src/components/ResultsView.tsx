"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Trophy, TrendingUp, Target, ShieldAlert, FileText, ArrowRight } from "lucide-react";
import Link from "next/link";

export default function ResultsView({ results, averageScore, totalAppeared, mockTests }: any) {
  const containerVars: any = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };
  const itemVars: any = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <motion.div variants={containerVars} initial="hidden" animate="show" className="space-y-8 max-w-7xl mx-auto pb-12">
      <motion.div variants={itemVars}>
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Results & Analytics</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Track your performance and scores across all exams.</p>
      </motion.div>

      <motion.div variants={containerVars} className="grid gap-4 md:gap-6 md:grid-cols-3">
        <motion.div variants={itemVars}>
          <Card className="border-0 shadow-sm bg-gradient-to-br from-blue-500 to-indigo-600 text-white overflow-hidden relative">
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-blue-100">Average Score</CardTitle>
              <TrendingUp className="w-4 h-4 text-blue-100" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-black">{averageScore ? Math.round(averageScore) : 0}%</div>
              <p className="text-xs text-blue-200 mt-1">Across all recorded exams</p>
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div variants={itemVars}>
          <Card className="border-0 shadow-sm bg-white dark:bg-slate-950">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Total Exams Appeared</CardTitle>
              <Target className="w-4 h-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-slate-900 dark:text-white">{totalAppeared}</div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        <motion.div variants={itemVars} className="space-y-6">
          <Card className="border-0 shadow-sm bg-white dark:bg-slate-950 h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2"><Trophy className="w-5 h-5 text-amber-500"/> Performance History</CardTitle>
              <CardDescription>All your recorded exam scores.</CardDescription>
            </CardHeader>
            <CardContent>
              {results.length === 0 ? (
                <div className="text-center py-10 px-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800">
                  <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Trophy className="w-6 h-6 text-slate-400" />
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 font-medium">No results recorded yet.</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {results.map((result: any, i: number) => (
                    <motion.div 
                      key={result.id} 
                      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
                      className="space-y-2 group p-4 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-900/50 transition-colors"
                    >
                      <div className="flex items-center justify-between text-sm">
                        <Link href={`/exams/${result.examId}`} className="font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {result.exam.name}
                        </Link>
                        <div className="flex items-center gap-4">
                          <span className="text-slate-500 font-medium text-xs">
                            {result.score} / {result.maxScore}
                          </span>
                          <span className="font-black w-12 text-right text-indigo-600 dark:text-indigo-400">
                            {result.percent ? Math.round(result.percent) : 0}%
                          </span>
                        </div>
                      </div>
                      <Progress value={result.percent || 0} className="h-1.5" />
                      {result.remarks && (
                        <p className="text-xs text-slate-500 pt-1 font-medium italic">Note: {result.remarks}</p>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVars} className="space-y-6">
          <h2 className="text-2xl font-black tracking-tight flex items-center gap-2 text-slate-900 dark:text-white">
            <FileText className="w-6 h-6 text-indigo-500" /> Mock Test Reports
          </h2>
          
          {mockTests.length === 0 ? (
            <Card className="border-0 shadow-sm bg-white dark:bg-slate-950">
              <CardContent className="text-center py-10 px-4 bg-slate-50 dark:bg-slate-900/50 rounded-2xl m-6 border border-dashed border-slate-200 dark:border-slate-800">
                <FileText className="w-8 h-8 text-slate-400 mx-auto mb-3" />
                <p className="text-slate-500 font-medium">No completed mock tests yet. Take a mock test to see your detailed security audit and score!</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {mockTests.map((test: any, i: number) => {
                const testScore = test.score || 0
                const totalScore = test.questions?.length || 0
                const percentage = totalScore > 0 ? Math.round((testScore / totalScore) * 100) : 0
                
                const violations = test.violations || { tabSwitches: 0, fullscreenExits: 0 }
                const hasViolations = violations.tabSwitches > 0 || violations.fullscreenExits > 0
                
                return (
                  <motion.div key={test._id.toString()} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 * i }}>
                    <Card className="border-0 shadow-sm bg-white dark:bg-slate-950 overflow-hidden group hover:shadow-md transition-all">
                      <CardContent className="p-0">
                        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
                          <div className="flex justify-between items-start mb-4">
                            <div>
                              <h3 className="font-bold text-lg text-slate-900 dark:text-white group-hover:text-indigo-600 transition-colors">{test.title}</h3>
                              <p className="text-xs text-slate-500 font-medium mt-0.5">
                                Taken on {new Date(test.updatedAt).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="text-right">
                              <span className="text-3xl font-black text-indigo-600">{percentage}%</span>
                              <div className="text-xs font-bold text-slate-400 mt-0.5">{testScore} / {totalScore} correct</div>
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {hasViolations ? (
                               <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-red-50 text-red-700 dark:bg-red-900/30 dark:text-red-400 text-xs font-bold border border-red-200 dark:border-red-800/50">
                                 <ShieldAlert className="w-3.5 h-3.5" /> Violations Detected
                               </span>
                            ) : (
                               <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-green-50 text-green-700 dark:bg-green-900/30 dark:text-green-400 text-xs font-bold border border-green-200 dark:border-green-800/50">
                                 <ShieldAlert className="w-3.5 h-3.5" /> Clean Security Audit
                               </span>
                            )}
                          </div>
                        </div>
                        <div className="bg-slate-50 dark:bg-slate-900/50 p-3 flex justify-end">
                          <Link href={`/mock-tests/${test._id.toString()}`}>
                            <Button variant="ghost" className="text-sm h-8 gap-2 text-indigo-600 hover:text-indigo-700 hover:bg-indigo-100 dark:text-indigo-400 dark:hover:bg-indigo-900/50">
                              Detailed Report <ArrowRight className="w-4 h-4" />
                            </Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                )
              })}
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  )
}

