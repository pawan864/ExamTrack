import mongoose from 'mongoose'

const SubmissionSchema = new mongoose.Schema({
  assessmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  
  // Object mapping question index or ID to selected option index
  answers: { type: mongoose.Schema.Types.Mixed, default: {} },
  
  score: { type: Number, default: null },
  totalMarks: { type: Number, required: true },
  
  status: { type: String, enum: ['In Progress', 'Submitted', 'Graded'], default: 'In Progress' },
  
  facultyFeedback: { type: String },
  
  violations: {
    tabSwitches: { type: Number, default: 0 },
    fullscreenExits: { type: Number, default: 0 }
  },
  
  timeLeft: { type: Number },
  
  submittedAt: { type: Date }
}, {
  timestamps: true
})

SubmissionSchema.index({ assessmentId: 1, studentId: 1, status: 1 })
SubmissionSchema.index({ studentId: 1, status: 1 })

export default mongoose.models.Submission || mongoose.model('Submission', SubmissionSchema)
