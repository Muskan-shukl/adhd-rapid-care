const mongoose = require('mongoose');

const AssessmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'PatientProfile' },
  type: { type: String, enum: ['initial', 'follow_up'], default: 'initial', required: true },
  responses: mongoose.Schema.Types.Mixed,
  aiAnalysis: { type: mongoose.Schema.Types.Mixed, default: { summary: 'No analysis yet' } },
  aiConfidenceScore: { type: Number, default: 0.85 },
  riskFlags: { type: [String], default: ['Low'] },
  requiresManualReview: { type: Boolean, default: false },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date,
  status: {
    type: String,
    enum: ['not_started', 'in_progress', 'submitted', 'reviewed'],
    default: 'not_started'
  }
}, { timestamps: true });

module.exports = mongoose.model('Assessment', AssessmentSchema); 