import dbConnect from './mongodb'
import Activity from '@/models/Activity'

export async function logActivity(userId: string, action: string, details?: string, metadata?: any) {
  try {
    await dbConnect()
    await Activity.create({
      userId,
      action,
      details,
      metadata
    })
  } catch (error) {
    console.error('Failed to log activity:', error)
  }
}

