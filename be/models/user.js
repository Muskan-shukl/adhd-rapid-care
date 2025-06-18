const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    role: {
        type: String,
        enum: ['patient', 'psychiatrist', 'nurse', 'admin', 'support'],
        default: 'patient',
    },
    emailVerified: { type: Boolean, default: false },
    twoFAEnabled: { type: Boolean, default: false },
    lastLogin: { type: Date },
    timezone: { type: String, default: 'UTC' },
  refreshToken: { type: String }, // Store refresh token for invalidation
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);