const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema({
    name: { type: String, required: true }, 
    email: { type: String, required: true, unique: true },
    dateOfBirth: {
        type: Date,
        required: function() {
            return this.role === 'patient';
        }
    },
    passwordHash: { 
        type: String, 
        required: function() {
            return this.authProvider === 'local' || !this.authProvider;
        }
    },
    role: {
        type: String,
        enum: ['patient', 'psychiatrist', 'nurse', 'admin', 'support'],
        default: 'patient',
  },
  phone: {
    type: String,
    validate: {
      validator: function (v) {
        // Allow international format: +1234567890 or local format: 1234567890
        return /^\+?\d{10,14}$/.test(v);
      },
      message: props => `${props.value} is not a valid phone number!`
    }
  },
 
    emailVerified: { type: Boolean, default: false },
    twoFAEnabled: { type: Boolean, default: false },
    lastLogin: { type: Date },
  timezone: { type: String, default: 'UTC' },
  profileImage: {
    type: String,
    default: 'https://cdn-icons-png.flaticon.com/512/149/149071.png', // Replace with your default image URL
  },
  authProvider: {
    type: String,
    enum: ['local', 'google'],
    default: 'local'
  },
  refreshToken: { type: String }, // Store refresh token for invalidation
  passwordResetToken: { type: String }, // Store password reset token
  passwordResetExpires: { type: Date }, // Store password reset token expiry
  about: {
    type: mongoose.Schema.Types.Mixed,
    default: {},
  },
  description:{type: String },
  qualifications:{type: String },
  createdAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('User', UserSchema);