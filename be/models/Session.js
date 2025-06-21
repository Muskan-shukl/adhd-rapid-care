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
     default: 'scheduled'
   },
   duration: {
     type: Number,
     required: true
   }
 }, { 
   timestamps: true 
 });
 
 module.exports = mongoose.model('Session', SessionSchema); 