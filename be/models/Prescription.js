const mongoose = require('mongoose');

const PrescriptionSchema = new mongoose.Schema({
  session: { type: mongoose.Schema.Types.ObjectId, ref: 'Session' },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'PatientProfile' },
  medicationName: String,
  dosage: String,
  frequency: String,
  durationDays: Number,
  specialInstructions: String,
  prescriber: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  prescriptionFileUrl: String,
  eScriptId: String,
  issuedAt: { type: Date, default: Date.now },
  route: {
    type: String,
    enum: ['Oral', 'Intramuscular', 'Subcutaneous', 'Buccal'],
    required: false
  },
  startDate: { type: Date },
  refillsAllowed: { type: Number },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled', 'expired'],
    default: 'active'
  }
}, { timestamps: true });

module.exports = mongoose.model('Prescription', PrescriptionSchema); 