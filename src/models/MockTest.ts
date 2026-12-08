import mongoose from 'mongoose'

export interface IMockTest extends mongoose.Document {
  userId: mongoose.Types.ObjectId
  title: string
  topic?: string
  questions: {
    question: string
    options: string[]
    correctAnswer: number
  }[]
  status: 'pending' | 'completed'
  score: number | null
  totalScore: number | null
  environmentDetails?: {
    ip: string
    os: string
    location: string
  }
  violations?: {
    tabSwitches: number
    fullscreenExits: number
  }
  userAnswers?: Record<string, number>
  scheduledAt?: Date
  createdAt: Date
  updatedAt: Date
}

const MockTestSchema = new mongoose.Schema<IMockTest>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    topic: { type: String },
    questions: [
      {
        question: { type: String, required: true },
        options: [{ type: String, required: true }],
        correctAnswer: { type: Number, required: true }
      }
    ],
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
    score: { type: Number, default: null },
    totalScore: { type: Number, default: null },
    environmentDetails: {
      ip: { type: String },
      os: { type: String },
      location: { type: String }
    },
    violations: {
      tabSwitches: { type: Number, default: 0 },
      fullscreenExits: { type: Number, default: 0 }
    },
    userAnswers: { type: Object },
    scheduledAt: { type: Date }
  },
  { timestamps: true }
)

MockTestSchema.index({ userId: 1, createdAt: -1 })

export default mongoose.models.MockTest || mongoose.model<IMockTest>('MockTest', MockTestSchema)
