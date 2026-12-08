import mongoose from 'mongoose'

const AssistanceQuerySchema = new mongoose.Schema(
  {
    ticketCode: { type: String, required: true, unique: true, index: true },
    role: { type: String, enum: ['student', 'faculty'], required: true, index: true },
    verifiedUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    name: { type: String, required: true },
    identifier: { type: String, required: true },
    query: { type: String, required: true },
    status: { type: String, enum: ['Pending', 'Resolved'], default: 'Pending', index: true },
    resolution: { type: String, default: '' },
    resolvedBy: { type: String, default: '' },
    resolvedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
  }
)

AssistanceQuerySchema.index({ role: 1, status: 1, createdAt: -1 })

export default mongoose.models.AssistanceQuery ||
  mongoose.model('AssistanceQuery', AssistanceQuerySchema)
