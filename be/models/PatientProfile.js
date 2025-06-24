const mongoose = require('mongoose');

const PatientProfileSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    dateOfBirth: Date,
    countryCode: String,
    phone: String,
    emergencyContact: {
        name: String,
        phone: String
    },
    medicalHistory: mongoose.Schema.Types.Mixed,
    intakeStatus: {
        type: String,
        enum: ['pending', 'in_progress', 'completed', 'requires_review'],
        default: 'pending'
    },
    assignedPsychiatrist: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['active', 'inactive'], default: 'active' }
}, { timestamps: true });

module.exports = mongoose.model('PatientProfile', PatientProfileSchema);
