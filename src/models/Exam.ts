import mongoose from 'mongoose'

const TopicSchema = new mongoose.Schema({
  name: { type: String, required: true },
  isCompleted: { type: Boolean, default: false }
})

const SubjectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: String,
  topics: [TopicSchema]
})

const ResultSchema = new mongoose.Schema({
  score: Number,
  maxScore: Number,
  percent: Number,
  attempts: { type: Number, default: 1 },
  remarks: String
})

const ExamSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  description: String,
  category: String,
  examDate: Date,
  applicationDeadline: Date,
  admitCardDate: Date,
  status: { type: String, default: 'ELIGIBLE' },
  websiteUrl: String,
  subjects: [SubjectSchema],
  result: ResultSchema
}, {
  timestamps: true
})

export default mongoose.models.Exam || mongoose.model('Exam', ExamSchema)
