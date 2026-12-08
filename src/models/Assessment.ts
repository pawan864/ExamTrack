import mongoose from 'mongoose'

const AssessmentSchema = new mongoose.Schema({
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  category: { type: String }, // e.g. Programming, Business
  questions: [{
    questionText: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctOptionIndex: { type: Number, required: true },
    marks: { type: Number, default: 1 }
  }],
  status: { type: String, enum: ['Draft', 'Published'], default: 'Draft' },
  durationMinutes: { type: Number, default: 60 },
  totalMarks: { type: Number, default: 100 },
  examType: { type: String, default: 'General' },
  scheduledFor: { type: Date },
  
  // Targeting
  sections: [{ type: String }],
  batches: [{ type: String }],
  specificStudents: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, {
  timestamps: true
})

AssessmentSchema.index({ status: 1, createdAt: -1 })
AssessmentSchema.index({ facultyId: 1, createdAt: -1 })

export default mongoose.models.Assessment || mongoose.model('Assessment', AssessmentSchema)
