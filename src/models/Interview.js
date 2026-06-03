import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    interviewId: { type: String, required: true, unique: true, trim: true, index: true },
    application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', index: true },
    interviewer: { type: String, trim: true },
    round: { type: String, required: true, trim: true },
    scheduledAt: { type: Date, index: true },
    result: { type: String, enum: ['pending', 'pass', 'fail'], default: 'pending', index: true },
    sourceId: { type: String, required: true, unique: true, index: true },
    raw: mongoose.Schema.Types.Mixed
  },
  { timestamps: true, strict: false }
);

interviewSchema.index({ round: 'text', interviewer: 'text' });

export default mongoose.models.Interview || mongoose.model('Interview', interviewSchema);
