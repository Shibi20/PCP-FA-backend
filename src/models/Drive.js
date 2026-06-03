import mongoose from 'mongoose';

const driveSchema = new mongoose.Schema(
  {
    driveId: { type: String, required: true, unique: true, trim: true, index: true },
    company: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', index: true },
    title: { type: String, required: true, trim: true },
    mode: { type: String, default: 'on-campus', trim: true },
    location: { type: String, default: 'campus', trim: true },
    registrationDeadline: { type: Date },
    rounds: { type: mongoose.Schema.Types.Mixed },
    status: { type: String, default: 'open', index: true },
    sourceId: { type: String, required: true, unique: true, index: true },
    raw: mongoose.Schema.Types.Mixed
  },
  { timestamps: true, strict: false }
);

driveSchema.index({ title: 'text', location: 'text' });

export default mongoose.models.Drive || mongoose.model('Drive', driveSchema);
