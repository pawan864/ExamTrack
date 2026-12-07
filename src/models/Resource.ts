import mongoose from 'mongoose'

export interface IResource extends mongoose.Document {
  userId: mongoose.Types.ObjectId
  folderId?: mongoose.Types.ObjectId
  title: string
  type: 'file' | 'note'
  content?: string
  fileUrl?: string
  fileName?: string
  fileType?: string
  createdAt: Date
  updatedAt: Date
}

const ResourceSchema = new mongoose.Schema<IResource>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    folderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder' },
    title: { type: String, required: true },
    type: { type: String, required: true, enum: ['file', 'note'] },
    content: { type: String },
    fileUrl: { type: String },
    fileName: { type: String },
    fileType: { type: String }
  },
  { timestamps: true }
)

export default mongoose.models.Resource || mongoose.model<IResource>('Resource', ResourceSchema)
