'use server'

import dbConnect from '@/lib/mongodb'
import Plan from '@/models/Plan'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function createPlan(formData: FormData) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  const title = formData.get('title') as string
  const description = formData.get('description') as string
  const dateStr = formData.get('date') as string
  const endDateStr = formData.get('endDate') as string
  const hourStr = formData.get('hour') as string
  const minuteStr = formData.get('minute') as string
  const ampm = formData.get('ampm') as string
  const priority = formData.get('priority') as string
  const durationStr = formData.get('duration') as string

  if (!title || !dateStr || !hourStr || !minuteStr || !ampm) return

  // Convert 12-hour AM/PM to 24-hour format
  let hour = parseInt(hourStr)
  if (ampm === 'PM' && hour !== 12) hour += 12
  if (ampm === 'AM' && hour === 12) hour = 0
  
  const paddedHour = hour.toString().padStart(2, '0')

  const startDate = new Date(`${dateStr}T${paddedHour}:${minuteStr}`)
  const endDate = endDateStr ? new Date(`${endDateStr}T${paddedHour}:${minuteStr}`) : startDate

  // Ensure end date is not before start date
  if (endDate < startDate) return

  // Parse duration if provided
  const duration = durationStr ? parseInt(durationStr) : undefined

  // Loop through dates and create an array of plans
  const plansToInsert = []
  let currentDate = new Date(startDate)

  // Safety cap to prevent accidental massive loops (e.g. max 365 days)
  let daysCount = 0

  while (currentDate <= endDate && daysCount <= 365) {
    plansToInsert.push({
      userId: session.userId,
      title,
      description,
      date: new Date(currentDate), // clone date
      duration,
      priority: priority || 'MEDIUM',
      status: 'TODO'
    })
    // Add 1 day
    currentDate.setDate(currentDate.getDate() + 1)
    daysCount++
  }

  if (plansToInsert.length > 0) {
    await Plan.insertMany(plansToInsert)
  }

  revalidatePath('/planner')
}

export async function togglePlanStatus(planId: string, currentStatus: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  const newStatus = currentStatus === 'COMPLETED' ? 'TODO' : 'COMPLETED'

  await Plan.findOneAndUpdate(
    { _id: planId, userId: session.userId },
    { status: newStatus }
  )

  revalidatePath('/planner')
}

export async function deletePlan(planId: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await Plan.findOneAndDelete({ _id: planId, userId: session.userId })
  revalidatePath('/planner')
}
