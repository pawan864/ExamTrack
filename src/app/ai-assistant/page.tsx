import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { AiClient } from './AiClient'

export default async function AiAssistantPage() {
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <AiClient />
    </div>
  )
}
