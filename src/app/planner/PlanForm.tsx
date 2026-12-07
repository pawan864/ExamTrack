'use client'

import { useState } from 'react'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { createPlan } from './actions'

const DURATION_OPTIONS = [
  { value: 15, label: '15 minutes' },
  { value: 30, label: '30 minutes' },
  { value: 45, label: '45 minutes' },
  { value: 60, label: '1 hour' },
  { value: 90, label: '1.5 hours' },
  { value: 120, label: '2 hours' },
  { value: 180, label: '3 hours' },
  { value: 240, label: '4 hours' },
  { value: 300, label: '5 hours' },
  { value: 360, label: '6 hours' },
  { value: 420, label: '7 hours' },
  { value: 480, label: '8 hours' },
  { value: 540, label: '9 hours' },
  { value: 600, label: '10 hours' },
  { value: 660, label: '11 hours' },
  { value: 720, label: '12 hours' }
]

export function PlanForm({ onSuccess }: { onSuccess?: () => void }) {
  const nowForStr = new Date();
  const todayStr = `${nowForStr.getFullYear()}-${(nowForStr.getMonth()+1).toString().padStart(2, '0')}-${nowForStr.getDate().toString().padStart(2, '0')}`;
  
  const [dateType, setDateType] = useState<'today' | 'custom'>('today')
  const [selectedDate, setSelectedDate] = useState(todayStr)
  const [selectedEndDate, setSelectedEndDate] = useState('')
  const [selectedHour, setSelectedHour] = useState('')
  const [selectedMinute, setSelectedMinute] = useState('')
  const [selectedAmPm, setSelectedAmPm] = useState('')

  const handleSubmit = async (formData: FormData) => {
    await createPlan(formData)
    if (onSuccess) onSuccess()
  }

  // Calculate max duration and past time validation
  let maxDurationMinutes = 1440 // 24 hours default max
  let isPastTime = false
  
  const isTimeFullySelected = selectedHour !== '' && selectedMinute !== '' && selectedAmPm !== ''
  const isRecurring = dateType === 'custom' && selectedEndDate !== '' && selectedEndDate > selectedDate

  if (isTimeFullySelected) {
    let hour = parseInt(selectedHour)
    if (selectedAmPm === 'PM' && hour !== 12) hour += 12
    if (selectedAmPm === 'AM' && hour === 12) hour = 0
    const minutes = parseInt(selectedMinute)
    
    // 1. DURATION LIMIT: Always enforce midnight boundary regardless of what day is selected
    const now = new Date()
    const selectedTimeMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour, minutes).getTime()
    const midnightMs = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0).getTime()
    
    maxDurationMinutes = Math.floor((midnightMs - selectedTimeMs) / 60000)
    
    // 2. PAST TIME LIMIT: Only block past times if scheduling for TODAY specifically
    if (dateType === 'today' || selectedDate === todayStr) {
      // Compare down to the exact minute
      const currentMinuteMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes()).getTime()
      
      if (selectedTimeMs < currentMinuteMs) {
        isPastTime = true
      }
    }
  }

  return (
    <form action={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <label className="text-sm font-medium">Task Title</label>
        <input 
          name="title" 
          required 
          placeholder="e.g. Read Chapter 4"
          className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
        />
      </div>
      
      <div className="space-y-2">
        <label className="text-sm font-medium">Description (Optional)</label>
        <textarea 
          name="description" 
          placeholder="Add details or page numbers..."
          className="w-full flex min-h-[80px] rounded-md border border-slate-200 bg-white px-3 py-2 text-sm placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
        />
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium">When?</label>
        <div className="flex gap-4">
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input 
              type="radio" 
              name="dateMode" 
              value="today" 
              checked={dateType === 'today'} 
              onChange={() => setDateType('today')}
              className="text-blue-600 focus:ring-blue-500"
            />
            Today
          </label>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input 
              type="radio" 
              name="dateMode" 
              value="custom" 
              checked={dateType === 'custom'} 
              onChange={() => setDateType('custom')}
              className="text-blue-600 focus:ring-blue-500"
            />
            Custom Range
          </label>
        </div>
      </div>

      {dateType === 'today' ? (
        <input type="hidden" name="date" value={todayStr} />
      ) : (
        <div className="grid grid-cols-2 gap-4 bg-slate-50 dark:bg-slate-900/50 p-3 rounded-lg border border-slate-100 dark:border-slate-800">
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500">Start Date</label>
            <input 
              type="date"
              name="date" 
              required={dateType === 'custom'} 
              value={selectedDate}
              min={todayStr}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
            />
          </div>
          <div className="space-y-2">
            <label className="text-xs font-medium text-slate-500">End Date (Optional)</label>
            <input 
              type="date"
              name="endDate" 
              value={selectedEndDate}
              min={selectedDate || todayStr}
              onChange={(e) => setSelectedEndDate(e.target.value)}
              title="If set, this task will be created for every day in this range!"
              className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
            />
          </div>
        </div>
      )}

      <div className="space-y-2">
        <label className="text-sm font-medium">Time</label>
        <div className="flex gap-2 items-center">
          <div className="flex flex-col gap-1 w-full">
            <span className="text-[10px] uppercase text-slate-500 font-bold ml-1">Hr</span>
            <select 
              name="hour" 
              required
              value={selectedHour}
              onChange={(e) => setSelectedHour(e.target.value)}
              className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
            >
              <option value="" disabled>Hr</option>
              {Array.from({length: 12}, (_, i) => i + 1).map(h => (
                <option key={h} value={h}>{h}</option>
              ))}
            </select>
          </div>
          
          <span className="font-bold text-slate-400 mt-4">:</span>

          <div className="flex flex-col gap-1 w-full">
            <span className="text-[10px] uppercase text-slate-500 font-bold ml-1">Min</span>
            <select 
              name="minute" 
              required
              value={selectedMinute}
              onChange={(e) => setSelectedMinute(e.target.value)}
              className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
            >
              <option value="" disabled>Min</option>
              {Array.from({length: 60}, (_, i) => i).map(m => (
                <option key={m} value={m.toString().padStart(2, '0')}>{m.toString().padStart(2, '0')}</option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1 w-full">
            <span className="text-[10px] uppercase text-slate-500 font-bold ml-1">AM / PM</span>
            <select 
              name="ampm" 
              required
              value={selectedAmPm}
              onChange={(e) => setSelectedAmPm(e.target.value)}
              className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
            >
              <option value="" disabled>AM/PM</option>
              <option value="AM">AM</option>
              <option value="PM">PM</option>
            </select>
          </div>
        </div>
        {isPastTime && (
          <p className="text-xs text-red-500 mt-1 font-medium">You cannot schedule a task in the past.</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">Duration (Optional)</label>
          <select 
            name="duration"
            defaultValue=""
            disabled={isPastTime}
            className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 disabled:opacity-50"
          >
            <option value="">No limit</option>
            {DURATION_OPTIONS.map(opt => {
              const disabled = opt.value > maxDurationMinutes
              return (
                <option key={opt.value} value={opt.value} disabled={disabled} className={disabled ? "text-slate-300" : ""}>
                  {opt.label} {disabled && '(Ends tmrw)'}
                </option>
              )
            })}
          </select>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Priority</label>
          <select 
            name="priority"
            defaultValue="MEDIUM"
            className="w-full flex h-10 rounded-md border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950"
          >
            <option value="LOW">Low</option>
            <option value="MEDIUM">Medium</option>
            <option value="HIGH">High</option>
          </select>
        </div>
      </div>

      <Button type="submit" disabled={isPastTime} className="w-full bg-blue-600 hover:bg-blue-700 text-white shadow hover:shadow-md transition-all duration-200 dark:bg-blue-600 dark:hover:bg-blue-500 disabled:opacity-50 disabled:cursor-not-allowed">
        <Plus className="w-4 h-4 mr-2" /> Add Task
      </Button>
    </form>
  )
}
