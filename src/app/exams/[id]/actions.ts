'use server'

import dbConnect from '@/lib/mongodb'
import Exam from '@/models/Exam'
import { revalidatePath } from 'next/cache'

export async function addSubject(examId: string, formData: FormData) {
  await dbConnect()
  const name = formData.get('name') as string
  if (!name) return

  await Exam.findByIdAndUpdate(examId, {
    $push: { subjects: { name } }
  })

  revalidatePath(`/exams/${examId}`)
}

export async function addTopic(subjectId: string, examId: string, formData: FormData) {
  await dbConnect()
  const name = formData.get('name') as string
  if (!name) return

  await Exam.findOneAndUpdate(
    { _id: examId, 'subjects._id': subjectId },
    { $push: { 'subjects.$.topics': { name, isCompleted: false } } }
  )

  revalidatePath(`/exams/${examId}`)
}

export async function toggleTopicStatus(topicId: string, isCompleted: boolean, examId: string) {
  await dbConnect()
  
  // Mongoose allows updating nested array elements by using arrayFilters
  await Exam.findOneAndUpdate(
    { _id: examId },
    { $set: { 'subjects.$[].topics.$[topic].isCompleted': isCompleted } },
    { arrayFilters: [{ 'topic._id': topicId }] }
  )

  revalidatePath(`/exams/${examId}`)
}
