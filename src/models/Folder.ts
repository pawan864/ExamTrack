import mongoose from 'mongoose'

export interface IFolder extends mongoose.Document {
  userId: mongoose.Types.ObjectId
  name: string
  parentId?: mongoose.Types.ObjectId
  createdAt: Date
  updatedAt: Date
}

const FolderSchema = new mongoose.Schema<IFolder>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Folder' }
  },
  { timestamps: true }
)

export default mongoose.models.Folder || mongoose.model<IFolder>('Folder', FolderSchema)
