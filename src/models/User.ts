import mongoose from 'mongoose'

const UserSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, sparse: true, unique: true },
  mobile: { type: String, sparse: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['student', 'faculty', 'admin'], default: 'student' },
  originalRole: { type: String, enum: ['student', 'faculty', 'admin'] },
  facultyId: { type: String, sparse: true, unique: true }, // custom login ID for faculty
  adminId: { type: String, sparse: true, unique: true }, // custom login ID for admin
  status: { type: String, enum: ['active', 'blocked'], default: 'active' },
  needsPasswordChange: { type: Boolean, default: false },
  profilePhoto: { type: String },
  
  studentId: { type: String, sparse: true, unique: true }, // custom login ID for student
  
  // Student specific management fields
  feesStatus: { type: String, enum: ['Paid', 'Pending', 'Overdue'], default: 'Pending' },
  feesAmount: { type: Number, default: 0 },
  section: { type: String },
  batch: { type: String },
  assignedFacultyId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  
  // Faculty specific management fields
  sectionsTaught: [{ type: String }],
  batchesTaught: [{ type: String }],
  subjectsTaught: [{ type: String }],
  disabledStudentNavItems: [{ type: String }],
  facultyPreferences: {
    strictProctoring: { type: Boolean, default: false },
    maxTabSwitches: { type: Number, default: 3 },
    showResultsImmediately: { type: Boolean, default: true },
    allowDirectMessaging: { type: Boolean, default: true }
  }
}, {
  timestamps: true
})

UserSchema.pre('save', async function () {
  if (this.isNew) {
    if (!this.originalRole) {
      this.originalRole = this.role
    }
    if (this.role === 'student' && !this.studentId) {
      // Generate a unique 6-digit student ID
      this.studentId = 'STU' + Math.floor(100000 + Math.random() * 900000).toString()
    } else if (this.role === 'faculty' && !this.facultyId) {
      this.facultyId = 'FAC' + Math.floor(1000 + Math.random() * 9000).toString()
    }
  }
})

export default mongoose.models.User || mongoose.model('User', UserSchema)
