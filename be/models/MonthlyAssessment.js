const mongoose = require('mongoose');

const MonthlyAssessmentSchema = new mongoose.Schema({
  patientId: { type: mongoose.Schema.Types.ObjectId, ref: 'PatientProfile', required: true },
  sessionId: { type: mongoose.Schema.Types.ObjectId, ref: 'NurseSession', required: true },
  completedAt: { type: Date, default: Date.now },

  // Metrics (1–10)
  symptomManagement: { type: Number, min: 1, max: 10 },
  mood: { type: Number, min: 1, max: 10 },
  focus: { type: Number, min: 1, max: 10 },
  sleep: { type: Number, min: 1, max: 10 },
  appetite: { type: Number, min: 1, max: 10 },
  productivity: { type: Number, min: 1, max: 10 },
  energy: { type: Number, min: 1, max: 10 },
  stress: { type: Number, min: 1, max: 10 },

  // Medication Review
  medicationAdherence: { type: String, enum: ['yes', 'no', 'sometimes'] },
  missedDosesPerWeek: { type: Number, min: 0 },
  sideEffectsSeverity: { type: Number, min: 1, max: 10 },
  sideEffectsDescription: String,
  medicationEffectiveness: { type: Number, min: 1, max: 10 },

  // Life Impact
  workPerformance: { type: Number, min: 1, max: 10 },
  relationshipImpact: { type: Number, min: 1, max: 10 },
  dailyActivities: { type: Number, min: 1, max: 10 },

  // Open-ended
  biggestChallenges: String,
  whatHelpsMost: String,
  goalsNextMonth: String,
  questionsForNurse: String,

  // Status tracking
  status: {
    type: String,
    enum: ['draft', 'submitted', 'reviewed'],
    default: 'draft'
  },

  // Review tracking
  reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reviewedAt: Date,
  reviewNotes: String,
  aiAnalysisChecked: { type: Boolean, default: false }
}, { timestamps: true });

// Create index for faster queries
MonthlyAssessmentSchema.index({ patientId: 1, completedAt: -1 });

module.exports = mongoose.model('MonthlyAssessment', MonthlyAssessmentSchema); 