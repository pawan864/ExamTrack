import mongoose from 'mongoose'

export interface IDayWisePlan {
  _id?: mongoose.Types.ObjectId
  date: string
  topic: string
  isCompleted: boolean
}

export interface ISyllabus extends mongoose.Document {
  userId: mongoose.Types.ObjectId
  examName: string
  subject: string
  title: string
  content?: string
  fileUrl?: string
  fileType?: string
  fileName?: string
  dayWisePlan?: IDayWisePlan[]
  createdAt: Date
  updatedAt: Date
}

const SyllabusSchema = new mongoose.Schema<ISyllabus>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    examName: { type: String, required: true },
    subject: { type: String, required: true },
    title: { type: String, required: true },
    content: { type: String },
    fileUrl: { type: String },
    fileType: { type: String },
    fileName: { type: String },
    dayWisePlan: [
      {
        date: { type: String, required: true },
        topic: { type: String, required: true },
        isCompleted: { type: Boolean, default: false }
      }
    ]
  },
  { timestamps: true }
)

export default mongoose.models.Syllabus || mongoose.model<ISyllabus>('Syllabus', SyllabusSchema)
