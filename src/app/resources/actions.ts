'use server'

import dbConnect from '@/lib/mongodb'
import Folder from '@/models/Folder'
import Resource from '@/models/Resource'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function createFolder(name: string, parentId?: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await Folder.create({
    userId: session.userId,
    name,
    parentId: parentId || undefined
  })

  revalidatePath('/resources')
}

export async function createResource(formData: FormData) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  const title = formData.get('title') as string
  const type = formData.get('type') as 'file' | 'note'
  const folderId = formData.get('folderId') as string
  const content = formData.get('content') as string
  const fileUrl = formData.get('fileUrl') as string
  const fileName = formData.get('fileName') as string
  const fileType = formData.get('fileType') as string

  if (!title) return

  await Resource.create({
    userId: session.userId,
    title,
    type,
    folderId: folderId || undefined,
    content,
    fileUrl,
    fileName,
    fileType
  })

  revalidatePath('/resources')
}

export async function deleteFolder(id: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  // Simple deletion: delete the folder and all its immediate resources
  // (In a full production app, this would be recursive, but this suffices for now)
  await Resource.deleteMany({ folderId: id, userId: session.userId })
  await Folder.deleteOne({ _id: id, userId: session.userId })
  
  revalidatePath('/resources')
}

export async function deleteResource(id: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await Resource.deleteOne({ _id: id, userId: session.userId })
  revalidatePath('/resources')
}
