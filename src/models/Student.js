import mongoose from 'mongoose';

const studentSchema = new mongoose.Schema(
  {
    studentID: { type: String, required: true, unique: true, trim: true, index: true },
    registerNumber: { type: String, trim: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, index: true },
    department: { type: String, default: 'unknown', trim: true, index: true },
    batch: { type: String, default: 'unknown', trim: true, index: true },
    cgpa: { type: Number, default: 0, min: 0, max: 10 },
    skills: [{ type: String, trim: true }],
    graduationYear: { type: String, default: 'unknown', trim: true, index: true },
    phone: { type: String, trim: true },
    status: { type: String, default: 'eligible', index: true },
    placementStatus: { type: String, default: 'eligible', index: true },
    sourceId: { type: String, required: true, unique: true, index: true },
    raw: mongoose.Schema.Types.Mixed
  },
  { timestamps: true, strict: false }
);

studentSchema.index({ name: 'text', email: 'text', department: 'text', skills: 'text' });

export default mongoose.models.Student || mongoose.model('Student', studentSchema);
