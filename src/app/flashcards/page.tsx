import { getSession } from '@/lib/auth'
import { redirect } from 'next/navigation'
import dbConnect from '@/lib/mongodb'
import FlashcardDeck from '@/models/FlashcardDeck'
import { FlashcardsClient } from './FlashcardsClient'

export default async function FlashcardsPage() {
  const session = await getSession()
  if (!session?.userId) redirect('/login')

  await dbConnect()

  const decks = await FlashcardDeck.find({ userId: session.userId }).sort({ createdAt: -1 }).lean()

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <FlashcardsClient initialDecks={JSON.parse(JSON.stringify(decks))} />
    </div>
  )
}
