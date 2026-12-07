import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import dbConnect from '@/lib/mongodb'
import Folder from '@/models/Folder'
import Resource from '@/models/Resource'
import { ResourcesClient } from './ResourcesClient'

export default async function ResourcesPage() {
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  await dbConnect()

  const folders = await Folder.find({ userId: session.userId }).sort({ name: 1 }).lean()
  const resources = await Resource.find({ userId: session.userId }).sort({ createdAt: -1 }).lean()

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <ResourcesClient 
        initialFolders={JSON.parse(JSON.stringify(folders))} 
        initialResources={JSON.parse(JSON.stringify(resources))} 
      />
    </div>
  )
}
