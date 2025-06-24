const mongoose = require('mongoose');

const DoctorAssessmentSchema = new mongoose.Schema({
  doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  patient: { type: mongoose.Schema.Types.ObjectId, ref: 'PatientProfile', required: true },
  assessment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assessment', required: true }
}, { timestamps: true });

module.exports = mongoose.model('DoctorAssessment', DoctorAssessmentSchema); 