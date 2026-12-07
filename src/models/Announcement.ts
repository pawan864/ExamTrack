import mongoose from 'mongoose'

const announcementSchema = new mongoose.Schema({
  title: { type: String, required: true },
  content: { type: String, required: true },
  targetAudience: { 
    type: String, 
    enum: ['all', 'students', 'faculty', 'section'], 
    default: 'all' 
  },
  section: { type: String },
  facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // If it's a faculty-created announcement
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  authorName: { type: String, required: true },
  authorRole: { type: String, required: true },
  priority: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
}, { timestamps: true })

export default mongoose.models.Announcement || mongoose.model('Announcement', announcementSchema)
