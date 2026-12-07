import mongoose from 'mongoose'

const messageSchema = new mongoose.Schema({
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: { type: String, required: true },
  senderRole: { type: String, required: true },
  content: { type: String, required: true },
  imageUrl: { type: String }, // Optional attached image
  createdAt: { type: Date, default: Date.now }
})

const ticketSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { type: String, enum: ['Open', 'In Progress', 'Resolved'], default: 'Open' },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Urgent'], default: 'Medium' },
  messages: [messageSchema],
}, {
  timestamps: true
})

export default mongoose.models.Ticket || mongoose.model('Ticket', ticketSchema)
