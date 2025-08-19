import mongoose from 'mongoose';

const ApplicationSchema = new mongoose.Schema(
  {
    candidateName: { type: String, required: true, trim: true },
    role: { type: String, required: true, trim: true },
    yearsOfExperience: { type: Number, required: true, min: 0 },
    resumeLink: { type: String, required: false, trim: true },
    stage: {
      type: String,
      enum: ['Applied', 'Interview', 'Offer', 'Rejected'],
      default: 'Applied',
      index: true,
    },
  },
  { timestamps: true }
);

export const Application = mongoose.model('Application', ApplicationSchema);


