"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, TrendingUp, BrainCircuit, Activity, LineChart, PieChart } from "lucide-react";

export default function AnalyticsModule() {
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
        <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Advanced Analytics</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">Deep dive into your study patterns and cognitive performance.</p>
      </motion.div>

      <motion.div variants={containerVars} className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <motion.div variants={itemVars}>
          <Card className="border-0 shadow-sm bg-gradient-to-br from-fuchsia-500 to-purple-600 text-white overflow-hidden relative h-full">
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 relative z-10">
              <CardTitle className="text-sm font-medium text-purple-100">Study Efficiency</CardTitle>
              <BrainCircuit className="w-4 h-4 text-purple-100" />
            </CardHeader>
            <CardContent className="relative z-10">
              <div className="text-4xl font-black mb-2">92%</div>
              <p className="text-xs text-purple-200">High retention rate detected. Your pomodoro sessions are highly effective.</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVars}>
          <Card className="border-0 shadow-sm bg-white dark:bg-slate-950 h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Weekly Focus Hours</CardTitle>
              <Activity className="w-4 h-4 text-blue-500" />
            </CardHeader>
            <CardContent>
              <div className="text-4xl font-black text-slate-900 dark:text-white mb-2">24.5h</div>
              <p className="text-xs font-bold text-emerald-500 flex items-center gap-1">
                <TrendingUp className="w-3 h-3"/> +12% from last week
              </p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={itemVars}>
          <Card className="border-0 shadow-sm bg-white dark:bg-slate-950 h-full">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-slate-500">Strongest Subject</CardTitle>
              <BarChart className="w-4 h-4 text-emerald-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-black text-slate-900 dark:text-white mb-2">Physics</div>
              <p className="text-xs text-slate-500">Averaging 95% in recent mock tests.</p>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2">
        <motion.div variants={itemVars}>
          <Card className="border-0 shadow-sm bg-white dark:bg-slate-950 h-[400px] flex flex-col items-center justify-center p-6 border-dashed">
            <LineChart className="w-16 h-16 text-slate-200 dark:text-slate-800 mb-4" />
            <h3 className="font-bold text-lg text-slate-400">Performance Trend Chart</h3>
            <p className="text-sm text-slate-500 text-center max-w-sm mt-2">More data needed. Complete 2 more mock tests to generate your performance forecasting graph.</p>
          </Card>
        </motion.div>
        
        <motion.div variants={itemVars}>
          <Card className="border-0 shadow-sm bg-white dark:bg-slate-950 h-[400px] flex flex-col items-center justify-center p-6 border-dashed">
            <PieChart className="w-16 h-16 text-slate-200 dark:text-slate-800 mb-4" />
            <h3 className="font-bold text-lg text-slate-400">Topic Distribution</h3>
            <p className="text-sm text-slate-500 text-center max-w-sm mt-2">Syllabus breakdown visualization will appear here once you map your exam topics.</p>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}

