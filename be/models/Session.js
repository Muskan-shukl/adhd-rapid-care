 const mongoose = require('mongoose');
 
 const SessionSchema = new mongoose.Schema({
   doctorId: {
     type: mongoose.Schema.Types.ObjectId,
     ref: 'User',
     required: true
   },
   patientId: {
     type: mongoose.Schema.Types.ObjectId,
     ref: 'User',
     required: true
   },
   date: {
     type: String,
     required: true
   },
   startTime: {
     type: String,
     required: true
   },
   endTime: {
     type: String,
     required: true
   },
   status: {
     type: String,
     enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
     default: 'scheduled'
   },
   type: {
     type: String,
     enum: ['initial_consultation', 'follow_up', 'assessment', 'medication_review', 'consultation'],
     default: 'consultation'
   },
   duration: {
     type: Number,
     required: true
   },
   zoomJoinUrl: {
     type: String
   },
   zoomStartUrl: {
     type: String
   },
   zoomMeetingId: {
     type: String
   },
   // Link to GP referral (required for booking)
   referral: {
     type: mongoose.Schema.Types.ObjectId,
     ref: 'Referral'
   }
 }, { 
   timestamps: true 
 });
 
 // Indexes for better query performance
 SessionSchema.index({ doctorId: 1, date: 1 });
 SessionSchema.index({ patientId: 1, date: 1 });
 SessionSchema.index({ status: 1 });
 SessionSchema.index({ type: 1 });
 SessionSchema.index({ date: 1 });
 
 module.exports = mongoose.model('Session', SessionSchema); 