import mongoose from 'mongoose'

const ActivitySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true },
  details: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed }
}, {
  timestamps: true
})

// Index for faster queries sorted by time
ActivitySchema.index({ createdAt: -1 })
ActivitySchema.index({ userId: 1, createdAt: -1 })

export default mongoose.models.Activity || mongoose.model('Activity', ActivitySchema)

