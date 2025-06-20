const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true }, 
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
  profileImage: {
    type: String,
    default: 'https://cdn-icons-png.flaticon.com/512/149/149071.png', // Replace with your default image URL
  },
  refreshToken: { type: String }, // Store refresh token for invalidation
  passwordResetToken: { type: String }, // Store password reset token
  passwordResetExpires: { type: Date }, // Store password reset token expiry
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);