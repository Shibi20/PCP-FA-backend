import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema(
  {
    applicationId: { type: String, required: true, unique: true, trim: true, index: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', index: true },
    drive: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive', index: true },
    currentRound: { type: String, default: 'Initial', trim: true },
    status: { type: String, default: 'applied', index: true },
    appliedAt: { type: Date, default: Date.now, index: true },
    sourceId: { type: String, required: true, unique: true, index: true },
    raw: mongoose.Schema.Types.Mixed
  },
  { timestamps: true, strict: false }
);

applicationSchema.index({ student: 1, drive: 1 });

export default mongoose.models.Application || mongoose.model('Application', applicationSchema);
