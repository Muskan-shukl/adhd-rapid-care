const mongoose = require('mongoose');

// Schema for time slots within a day
const TimeSlotSchema = new mongoose.Schema({
  start: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 
  },
  end: {
    type: String,
    required: true,
    match: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/, 
  }
}, { _id: false });

const WeeklyAvailabilitySchema = new mongoose.Schema({
  Monday: TimeSlotSchema,
  Tuesday: TimeSlotSchema,
  Wednesday: TimeSlotSchema,
  Thursday: TimeSlotSchema,
  Friday: TimeSlotSchema,
  Saturday: TimeSlotSchema,
  Sunday: TimeSlotSchema
}, { _id: false });

const AvailabilitySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true 
  },
  timezone: {
    type: String,
    required: true,
    default: 'UTC'
  },
  slotDuration: {
    type: Number,
    required: true,
    min: 15, // Minimum 15 minutes
    max: 180, // Maximum 3 hours
    default: 30 // Default 30 minutes
  },
  breakDuration: {
    type: Number,
    required: true,
    min: 0, // Can be 0 for no break
    max: 60, // Maximum 1 hour break
    default: 10 // Default 10 minutes
  },
  availability: {
    type: WeeklyAvailabilitySchema,
    required: true,
    default: {}
  }
}, { 
  timestamps: true 
});

// Validate that end time is after start time for each time slot
AvailabilitySchema.pre('save', function(next) {
  const validateTimeSlot = (timeSlot) => {
    if (!timeSlot || !timeSlot.start || !timeSlot.end) return true; // Allow empty slots
    const startTime = new Date(`1970-01-01T${timeSlot.start}:00`);
    const endTime = new Date(`1970-01-01T${timeSlot.end}:00`);
    return endTime > startTime;
  };

  // Validate availability time slots
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  for (const day of days) {
    if (this.availability[day] && !validateTimeSlot(this.availability[day])) {
      return next(new Error(`Invalid time slot for ${day}: end time must be after start time`));
    }
  }

  next();
});

// Index for efficient queries
AvailabilitySchema.index({ userId: 1 });

module.exports = mongoose.model('Availability', AvailabilitySchema); 