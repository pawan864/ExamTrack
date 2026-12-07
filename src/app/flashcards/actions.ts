'use server'

import dbConnect from '@/lib/mongodb'
import FlashcardDeck from '@/models/FlashcardDeck'
import { getSession } from '@/lib/auth'
import { revalidatePath } from 'next/cache'

export async function createDeck(title: string, description: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await FlashcardDeck.create({
    userId: session.userId,
    title,
    description,
    cards: []
  })
  revalidatePath('/flashcards')
}

export async function deleteDeck(deckId: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await FlashcardDeck.deleteOne({ _id: deckId, userId: session.userId })
  revalidatePath('/flashcards')
}

export async function addCard(deckId: string, front: string, back: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await FlashcardDeck.updateOne(
    { _id: deckId, userId: session.userId },
    { $push: { cards: { front, back, status: 'learning' } } }
  )
  revalidatePath('/flashcards')
}

export async function deleteCard(deckId: string, cardId: string) {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await FlashcardDeck.updateOne(
    { _id: deckId, userId: session.userId },
    { $pull: { cards: { _id: cardId } } }
  )
  revalidatePath('/flashcards')
}

export async function updateCardStatus(deckId: string, cardId: string, status: 'learning' | 'known') {
  await dbConnect()
  const session = await getSession()
  if (!session?.userId) throw new Error('Unauthorized')

  await FlashcardDeck.updateOne(
    { _id: deckId, userId: session.userId, 'cards._id': cardId },
    { $set: { 'cards.$.status': status } }
  )
  revalidatePath('/flashcards')
}
