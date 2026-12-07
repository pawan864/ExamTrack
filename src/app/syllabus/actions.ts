'use server'

import dbConnect from '@/lib/mongodb'
import Syllabus from '@/models/Syllabus'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

import { promises as fs } from 'fs'
import path from 'path'

export async function createSyllabus(formData: FormData) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  const examName = formData.get('examName') as string
  const subject = formData.get('subject') as string
  const title = formData.get('title') as string
  const content = formData.get('content') as string
  const dayWiseData = formData.get('dayWiseData') as string
  const fileUrl = formData.get('fileUrl') as string
  const fileName = formData.get('fileName') as string
  const fileType = formData.get('fileType') as string

  if (!examName || !subject || !title) return

  let dayWisePlan = []
  if (dayWiseData) {
    try {
      dayWisePlan = JSON.parse(dayWiseData)
    } catch (e) {
      console.error("Failed to parse dayWiseData", e)
    }
  }

  await Syllabus.create({
    userId: session.userId,
    examName,
    subject,
    title,
    content,
    dayWisePlan,
    fileUrl,
    fileName,
    fileType
  })

  revalidatePath('/syllabus')
}

export async function toggleDayWiseStatus(syllabusId: string, dayId: string, isCompleted: boolean) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await Syllabus.findOneAndUpdate(
    { _id: syllabusId, userId: session.userId, 'dayWisePlan._id': dayId },
    { $set: { 'dayWisePlan.$.isCompleted': isCompleted } }
  )
  revalidatePath('/syllabus')
}

export async function deleteSyllabus(id: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await Syllabus.findOneAndDelete({ _id: id, userId: session.userId })
  revalidatePath('/syllabus')
}
