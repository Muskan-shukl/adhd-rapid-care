const mongoose = require('mongoose');

const AssessmentSchema = new mongoose.Schema({
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'PatientProfile' },
  type: { type: String, enum: ['initial', 'follow_up'], required: true },
  responses: mongoose.Schema.Types.Mixed,
  aiAnalysis: mongoose.Schema.Types.Mixed,
  aiConfidenceScore: Number,
  riskFlags: [String],
  requiresManualReview: { type: Boolean, default: false },
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Assessment', AssessmentSchema); 