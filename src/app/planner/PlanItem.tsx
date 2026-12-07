'use client'

import { togglePlanStatus, deletePlan } from './actions'
import { Trash2, CheckCircle2, Circle, Clock, Timer, Activity, Moon } from 'lucide-react'
import { useTransition, useState, useEffect } from 'react'

export function PlanItem({ plan }: { plan: any }) {
  const [isPending, startTransition] = useTransition()
  const [currentTime, setCurrentTime] = useState(Date.now())
  
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(Date.now()), 1000)
    return () => clearInterval(interval)
  }, [])

  const isCompleted = plan.status === 'COMPLETED'
  const planDateMs = new Date(plan.date).getTime()
  const durationMs = (plan.duration || 0) * 60000
  const endTimeMs = planDateMs + durationMs

  const handleToggle = () => {
    startTransition(() => {
      togglePlanStatus(plan._id.toString(), plan.status)
    })
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this task?')) {
      startTransition(() => {
        deletePlan(plan._id.toString())
      })
    }
  }

  const planDate = new Date(plan.date)
  const isToday = new Date().toDateString() === planDate.toDateString()
  const timeString = planDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  const displayTime = isToday ? timeString : `${planDate.toLocaleDateString()} at ${timeString}`

  // State calculations
  const isActive = currentTime >= planDateMs && currentTime <= endTimeMs && durationMs > 0
  const isWaiting = currentTime < planDateMs && durationMs > 0
  const isExpired = currentTime > endTimeMs && durationMs > 0
  
  // Format live countdown
  let countdownStr = ''
  if (isActive) {
    const remainingMs = endTimeMs - currentTime
    const hrs = Math.floor(remainingMs / 3600000)
    const mins = Math.floor((remainingMs % 3600000) / 60000)
    const secs = Math.floor((remainingMs % 60000) / 1000)
    countdownStr = `${hrs > 0 ? hrs + 'h ' : ''}${mins}m ${secs.toString().padStart(2, '0')}s`
  }

  return (
    <div className={`flex items-start justify-between p-4 border rounded-lg transition-all ${isCompleted ? 'bg-slate-50 border-slate-200 opacity-60 dark:bg-slate-900/50 dark:border-slate-800' : isActive ? 'bg-green-50/50 border-green-200 dark:bg-green-950/20 dark:border-green-900 shadow-md ring-1 ring-green-500/20' : 'bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-700 shadow-sm'}`}>
      <div className="flex items-start gap-3 flex-1">
        <button 
          onClick={handleToggle}
          disabled={isPending}
          className="mt-0.5 text-slate-400 hover:text-green-600 transition-colors shrink-0"
        >
          {isCompleted ? (
            <CheckCircle2 className="w-5 h-5 text-green-500" />
          ) : (
            <Circle className="w-5 h-5" />
          )}
        </button>
        <div>
          <h4 className={`font-medium ${isCompleted ? 'line-through text-slate-500' : isActive ? 'text-green-900 dark:text-green-100' : 'text-slate-900 dark:text-slate-100'}`}>
            {plan.title}
          </h4>
          {plan.description && (
            <p className="text-sm text-slate-500 mt-1">{plan.description}</p>
          )}
          <div className="flex gap-2 mt-2 items-center flex-wrap">
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${
              plan.priority === 'HIGH' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
              plan.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
              'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
            }`}>
              {plan.priority}
            </span>
            <span className="text-xs text-slate-500 flex items-center gap-1 font-medium bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
              <Clock className="w-3 h-3" />
              {displayTime}
            </span>
            
            {/* Always show static duration if set */}
            {plan.duration && (
              <span className="text-xs text-slate-500 flex items-center gap-1 font-medium bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                <Timer className="w-3 h-3" />
                {plan.duration >= 60 ? (plan.duration % 60 === 0 ? `${plan.duration / 60}h` : `${Math.floor(plan.duration / 60)}h ${plan.duration % 60}m`) : `${plan.duration}m`}
              </span>
            )}
            
            {/* INACTIVE Badge */}
            {isWaiting && (
              <span className="text-xs flex items-center gap-1 font-bold bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 px-2 py-0.5 rounded-md">
                <Moon className="w-3 h-3" />
                INACTIVE
              </span>
            )}

            {/* TIME UP Badge */}
            {isExpired && !isCompleted && (
              <span className="text-xs flex items-center gap-1 font-bold bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 px-2 py-0.5 rounded-md">
                <Timer className="w-3 h-3" />
                TIME UP
              </span>
            )}
            
            {/* Live Countdown Badge */}
            {isActive && (
              <span className="text-xs flex items-center gap-1.5 font-bold bg-green-100 text-green-700 dark:bg-green-900/50 dark:text-green-300 px-2 py-0.5 rounded-md animate-pulse shadow-sm">
                <Activity className="w-3 h-3" />
                ACTIVE: {countdownStr}
              </span>
            )}
          </div>
        </div>
      </div>
      
      <button 
        onClick={handleDelete}
        disabled={isPending}
        className="text-slate-400 hover:text-red-600 transition-colors p-2"
        title="Delete task"
      >
        <Trash2 className="w-4 h-4" />
      </button>
    </div>
  )
}
