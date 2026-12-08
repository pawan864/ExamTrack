import mongoose from 'mongoose'

const LecturePracticeSchema = new mongoose.Schema({
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  platformName: { type: String, default: 'GenZ Career Wing' },
  examLabel: { type: String, default: 'Lecture Practice MCQ' },
  examYear: { type: String },
  subject: { type: String },
  topic: { type: String },
  questionType: { type: String, default: 'MCQ' },
  tag: { type: String, default: 'Practice MCQ' },
  category: { type: String, default: 'Lecture Practice MCQ' },
  sourceType: { type: String, enum: ['ai', 'pdf', 'manual'], default: 'ai' },
  questions: [{
    questionType: { type: String, default: 'mcq' },
    questionText: { type: String, required: true },
    options: [{ type: String }],
    correctOptionIndex: { type: Number, default: 0 },
    modelAnswer: { type: String },
    marks: { type: Number, default: 1 }
  }],
  status: { type: String, enum: ['Draft', 'Published'], default: 'Draft' },
  durationMinutes: { type: Number, default: 30 },
  totalMarks: { type: Number, default: 100 },
  scheduledFor: { type: Date },

  // Targeting
  sections: [{ type: String }],
  batches: [{ type: String }],
  specificStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, {
  timestamps: true
})

LecturePracticeSchema.index({ facultyId: 1, createdAt: -1 })
LecturePracticeSchema.index({ status: 1, createdAt: -1 })

export default mongoose.models.LecturePractice || mongoose.model('LecturePractice', LecturePracticeSchema)
