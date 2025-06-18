const mongoose = require('mongoose');

const AdminSchema = new mongoose.Schema({
  email: { 
    type: String, 
    required: true, 
    unique: true,
    default: 'admin@adhdcare.com'
  },
  password: { 
    type: String, 
    required: true,
    default: 'admin123'
  },
  name: {
    type: String,
    default: 'System Admin'
  },
  lastLogin: {
    type: Date
  },
  refreshToken: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Admin', AdminSchema); 