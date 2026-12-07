import mongoose from 'mongoose'

export interface IPlan extends mongoose.Document {
  userId: mongoose.Types.ObjectId
  title: string
  description?: string
  date: Date
  duration?: number
  status: 'TODO' | 'IN_PROGRESS' | 'COMPLETED'
  priority: 'LOW' | 'MEDIUM' | 'HIGH'
  createdAt: Date
  updatedAt: Date
}

const PlanSchema = new mongoose.Schema<IPlan>({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  description: { type: String },
  date: { type: Date, required: true },
  duration: { type: Number },
  status: { type: String, enum: ['TODO', 'IN_PROGRESS', 'COMPLETED'], default: 'TODO' },
  priority: { type: String, enum: ['LOW', 'MEDIUM', 'HIGH'], default: 'MEDIUM' }
}, { 
  timestamps: true 
})

export default mongoose.models.Plan || mongoose.model<IPlan>('Plan', PlanSchema)
