import mongoose from 'mongoose'

const sectionMessageSchema = new mongoose.Schema({
  section: { type: String, required: true },
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: { type: String, required: true },
  senderRole: { type: String, enum: ['student', 'faculty', 'admin'], required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
})

// Index for fast querying by section and faculty
sectionMessageSchema.index({ facultyId: 1, section: 1, createdAt: 1 })

export default mongoose.models.SectionMessage || mongoose.model('SectionMessage', sectionMessageSchema)
