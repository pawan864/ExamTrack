"use client";

import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Target, CheckCircle2, Circle, Plus, TrendingUp, Trophy, Calendar, Flame } from "lucide-react";

const goals = [
  { id: 1, title: "Complete Physics Chapter 4", type: "daily", progress: 100, status: "completed", date: "Today" },
  { id: 2, title: "Take Full Mock Test 1", type: "weekly", progress: 40, status: "in-progress", date: "By Sunday" },
  { id: 3, title: "Score > 85% in Math", type: "milestone", progress: 75, status: "in-progress", date: "Next Month" },
  { id: 4, title: "Revise Organic Chemistry", type: "daily", progress: 0, status: "pending", date: "Today" },
];

export default function GoalsModule() {
  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white">Goals & Milestones</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Track your daily targets and macro milestones.</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-600/20 h-11 px-6">
          <Plus className="w-4 h-4 mr-2" />
          Create Goal
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="border-0 shadow-sm bg-gradient-to-br from-indigo-500 to-blue-600 text-white overflow-hidden relative">
            <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
            <CardContent className="p-6 relative z-10">
              <div className="flex items-center gap-2 mb-4 text-indigo-100">
                <Target className="w-5 h-5" />
                <span className="font-semibold">Weekly Target</span>
              </div>
              <div className="text-4xl font-black mb-2">12 / 15</div>
              <p className="text-indigo-100 text-sm">Goals completed this week</p>
              <Progress value={80} className="h-2 mt-4 bg-black/20" />
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="border-0 shadow-sm bg-white dark:bg-slate-950">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4 text-amber-500">
                <Flame className="w-5 h-5" />
                <span className="font-semibold text-slate-700 dark:text-slate-300">Current Streak</span>
              </div>
              <div className="text-4xl font-black text-slate-900 dark:text-white mb-2">5 Days</div>
              <p className="text-slate-500 text-sm">Keep it up! You are on fire.</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="border-0 shadow-sm bg-white dark:bg-slate-950">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-4 text-emerald-500">
                <Trophy className="w-5 h-5" />
                <span className="font-semibold text-slate-700 dark:text-slate-300">Total Milestones</span>
              </div>
              <div className="text-4xl font-black text-slate-900 dark:text-white mb-2">4 Achieved</div>
              <p className="text-slate-500 text-sm">Lifetime major milestones.</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="bg-white dark:bg-slate-950 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 lg:p-8 shadow-sm">
        <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5 text-indigo-500" /> Active Goals
        </h2>
        
        <div className="space-y-4">
          {goals.map((goal, i) => (
            <motion.div 
              key={goal.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.1 * i }}
              className="group flex items-center gap-4 p-4 rounded-2xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-900 hover:border-slate-200 dark:hover:border-slate-700 transition-all"
            >
              <div className="shrink-0">
                {goal.status === "completed" ? (
                  <CheckCircle2 className="w-6 h-6 text-emerald-500" />
                ) : (
                  <Circle className="w-6 h-6 text-slate-300 dark:text-slate-700 group-hover:text-indigo-400 transition-colors" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className={`font-semibold text-base ${goal.status === "completed" ? "line-through text-slate-500" : "text-slate-900 dark:text-white"}`}>
                  {goal.title}
                </h3>
                <div className="flex items-center gap-3 mt-1.5 text-xs font-medium">
                  <span className={`px-2 py-0.5 rounded-md ${goal.type === "daily" ? "bg-amber-100 text-amber-700" : goal.type === "weekly" ? "bg-blue-100 text-blue-700" : "bg-purple-100 text-purple-700"}`}>
                    {goal.type.toUpperCase()}
                  </span>
                  <span className="text-slate-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" /> {goal.date}
                  </span>
                </div>
              </div>
              <div className="w-32 shrink-0 hidden sm:block">
                <div className="flex justify-between text-xs font-bold mb-1.5 text-slate-500">
                  <span>Progress</span>
                  <span>{goal.progress}%</span>
                </div>
                <Progress value={goal.progress} className="h-1.5" />
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

