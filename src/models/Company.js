import mongoose from 'mongoose';

const companySchema = new mongoose.Schema(
  {
    companyId: { type: String, required: true, unique: true, trim: true, index: true },
    name: { type: String, required: true, trim: true, unique: true, index: true },
    role: { type: String, trim: true },
    package: { type: Number, default: 0 },
    eligibleDepartments: [{ type: String, trim: true }],
    minimumCgpa: { type: Number, default: 0 },
    driveDate: { type: Date },
    status: { type: String, default: 'active', index: true },
    staus: { type: String, default: 'active', index: true },
    sourceId: { type: String, required: true, unique: true, index: true },
    raw: mongoose.Schema.Types.Mixed
  },
  { timestamps: true, strict: false }
);

companySchema.index({ name: 'text', industry: 'text', location: 'text' });

export default mongoose.models.Company || mongoose.model('Company', companySchema);
