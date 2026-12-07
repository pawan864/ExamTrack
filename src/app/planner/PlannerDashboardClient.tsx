'use client'

import { useState } from 'react'
import { Plus, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { PlanItem } from './PlanItem'
import { PlanForm } from './PlanForm'

export function PlannerDashboardClient({ todayPlans, upcomingPlans, pastPlans = [] }: { todayPlans: any[], upcomingPlans: any[], pastPlans?: any[] }) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  
  const yesterdayForStr = new Date(Date.now() - 86400000)
  const yesterdayStr = `${yesterdayForStr.getFullYear()}-${(yesterdayForStr.getMonth()+1).toString().padStart(2, '0')}-${yesterdayForStr.getDate().toString().padStart(2, '0')}`
  const [historyDate, setHistoryDate] = useState(yesterdayStr)

  const filteredHistory = pastPlans.filter((plan: any) => {
    const d = new Date(plan.date)
    const dateStr = `${d.getFullYear()}-${(d.getMonth()+1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`
    return dateStr === historyDate
  })

  return (
    <div className="space-y-6 max-w-5xl mx-auto relative">
      <div className="flex justify-between items-end border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Study Planner</h1>
          <p className="text-slate-500 mt-1">Organize your study sessions and stay on track.</p>
        </div>
        <Button onClick={() => setIsFormOpen(true)} className="bg-blue-600 hover:bg-blue-700 text-white shadow hover:shadow-md transition-all duration-200 dark:bg-blue-600 dark:hover:bg-blue-500">
          <Plus className="w-4 h-4 mr-2" /> Add New Task
        </Button>
      </div>
      
      {/* Slide-over Form Drawer */}
      {isFormOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
            onClick={() => setIsFormOpen(false)}
          />
          
          {/* Drawer panel */}
          <div className="relative w-full max-w-md h-full bg-white dark:bg-slate-950 shadow-2xl overflow-y-auto animate-in slide-in-from-right duration-300 border-l border-slate-200 dark:border-slate-800 flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50">
              <div>
                <h2 className="text-lg font-bold">Add New Task</h2>
                <p className="text-sm text-slate-500">Schedule a new study session.</p>
              </div>
              <button 
                onClick={() => setIsFormOpen(false)}
                className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 bg-white dark:bg-slate-800 rounded-full border border-slate-200 dark:border-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="p-6">
              <PlanForm onSuccess={() => setIsFormOpen(false)} />
            </div>
          </div>
        </div>
      )}

      {/* Main Lists Layout (Full Width) */}
      <div className="grid md:grid-cols-2 gap-8 pt-2">
        <div className="space-y-4">
          <h3 className="text-xl font-semibold flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            Today's Plan
            <span className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 text-xs py-1 px-2.5 rounded-full">
              {todayPlans.length}
            </span>
          </h3>
          {todayPlans.length === 0 ? (
            <div className="p-10 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/20 text-slate-500">
              You have nothing scheduled for today.<br/>
              <button onClick={() => setIsFormOpen(true)} className="text-blue-600 font-medium mt-2 hover:underline">Create a task</button>
            </div>
          ) : (
            <div className="space-y-3">
              {todayPlans.map((plan: any) => (
                <PlanItem key={plan._id.toString()} plan={plan} />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-xl font-semibold flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
            Upcoming Plan
            <span className="bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 text-xs py-1 px-2.5 rounded-full">
              {upcomingPlans.length}
            </span>
          </h3>
          {upcomingPlans.length === 0 ? (
            <div className="p-10 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl text-slate-500">
              No upcoming tasks.
            </div>
          ) : (
            <div className="space-y-6 mt-4">
              {Object.entries(
                upcomingPlans.reduce((acc: any, plan: any) => {
                  const dateStr = new Date(plan.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })
                  if (!acc[dateStr]) acc[dateStr] = []
                  acc[dateStr].push(plan)
                  return acc
                }, {})
              ).map(([dateLabel, plans]: [string, any]) => (
                <div key={dateLabel} className="space-y-3">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider">{dateLabel}</h4>
                  <div className="space-y-2">
                    {plans.map((plan: any) => (
                      <PlanItem key={plan._id.toString()} plan={plan} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* History Section */}
      <div className="pt-8 border-t border-slate-200 dark:border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">History & Completed</h2>
            <p className="text-sm text-slate-500">View your past study sessions and completed tasks.</p>
          </div>
          <input 
            type="date" 
            value={historyDate}
            max={yesterdayStr}
            onChange={(e) => setHistoryDate(e.target.value)}
            className="flex h-10 w-full sm:w-auto rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
          />
        </div>

        {filteredHistory.length === 0 ? (
          <div className="p-10 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-900/20 text-slate-500">
            No tasks found for this date.
          </div>
        ) : (
          <div className="grid md:grid-cols-2 gap-4">
            {filteredHistory.map((plan: any) => (
              <PlanItem key={plan._id.toString()} plan={plan} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
