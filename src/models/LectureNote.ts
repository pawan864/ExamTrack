import mongoose from 'mongoose'

const LectureNoteSchema = new mongoose.Schema(
  {
    facultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    title: { type: String, required: true },
    platformName: { type: String, default: 'GenZ Career Wing' },
    subject: { type: String, default: '' },
    topic: { type: String, default: '' },
    sourceFileName: { type: String, default: '' },
    sourceType: { type: String, enum: ['ai', 'file'], default: 'ai' },
    slides: [
      {
        slideNumber: { type: Number, required: true },
        title: { type: String, required: true },
        subtitle: { type: String, default: '' },
        bulletPoints: [{ type: String }],
        keyHighlight: { type: String, default: '' },
        example: { type: String, default: '' },
        speakerNotes: { type: String, default: '' },
      },
    ],
    status: { type: String, enum: ['Draft', 'Published'], default: 'Draft' },
  },
  {
    timestamps: true,
  }
)

LectureNoteSchema.index({ facultyId: 1, createdAt: -1 })
LectureNoteSchema.index({ status: 1, createdAt: -1 })

export default mongoose.models.LectureNote || mongoose.model('LectureNote', LectureNoteSchema)
