import mongoose from 'mongoose'

export interface IFlashcardDeck extends mongoose.Document {
  userId: mongoose.Types.ObjectId
  title: string
  description?: string
  cards: {
    _id: mongoose.Types.ObjectId
    front: string
    back: string
    status: 'learning' | 'known'
  }[]
  createdAt: Date
  updatedAt: Date
}

const FlashcardDeckSchema = new mongoose.Schema<IFlashcardDeck>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    description: { type: String },
    cards: [
      {
        front: { type: String, required: true },
        back: { type: String, required: true },
        status: { type: String, enum: ['learning', 'known'], default: 'learning' }
      }
    ]
  },
  { timestamps: true }
)

export default mongoose.models.FlashcardDeck || mongoose.model<IFlashcardDeck>('FlashcardDeck', FlashcardDeckSchema)
