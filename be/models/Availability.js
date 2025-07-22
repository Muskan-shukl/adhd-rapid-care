const mongoose = require('mongoose');

// Schema for time slots within a day
const TimeSlotSchema = new mongoose.Schema({
  start: {
    type: String,
    required: true,
    match: /^(1[0-2]|0?[1-9]):[0-5][0-9]\s?(AM|PM)$/i, // AM/PM format validation (e.g., "9:00 AM", "1:30 PM")
  },
  end: {
    type: String,
    required: true,
    match: /^(1[0-2]|0?[1-9]):[0-5][0-9]\s?(AM|PM)$/i, // AM/PM format validation (e.g., "9:00 AM", "1:30 PM")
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
    min: 10, // Changed from 15 to 10 minutes minimum
    max: 180, // Maximum 3 hours
    default: 10 // Changed from 30 to 10 minutes default
  },
  breakDuration: {
    type: Number,
    required: true,
    min: 0, // Can be 0 for no break
    max: 60, // Maximum 1 hour break
    default: 5 // Changed from 10 to 5 minutes default
  },
  availability: {
    type: WeeklyAvailabilitySchema,
    required: true,
    default: {}
  }
}, { 
  timestamps: true 
});

// Helper function to convert AM/PM time to 24-hour format for comparison
const convertTo24Hour = (time12h) => {
  const [time, modifier] = time12h.split(/\s+/);
  let [hours, minutes] = time.split(':');
  
  if (hours === '12') {
    hours = '00';
  }
  
  if (modifier.toUpperCase() === 'PM') {
    hours = parseInt(hours, 10) + 12;
  }
  
  return `${hours.toString().padStart(2, '0')}:${minutes}`;
};

// Validate that end time is after start time for each time slot
AvailabilitySchema.pre('save', function(next) {
  const validateTimeSlot = (timeSlot) => {
    if (!timeSlot || !timeSlot.start || !timeSlot.end) return true; // Allow empty slots
    
    try {
      const start24 = convertTo24Hour(timeSlot.start);
      const end24 = convertTo24Hour(timeSlot.end);
      
      const startTime = new Date(`1970-01-01T${start24}:00`);
      const endTime = new Date(`1970-01-01T${end24}:00`);
      
      return endTime > startTime;
    } catch (error) {
      return false; // Invalid time format
    }
  };

  // Validate availability time slots
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  for (const day of days) {
    if (this.availability[day] && !validateTimeSlot(this.availability[day])) {
      return next(new Error(`Invalid time slot for ${day}: end time must be after start time and in correct AM/PM format`));
    }
  }

  next();
});

// Index for efficient queries
// AvailabilitySchema.index({ userId: 1 }); // Removed - already unique: true in schema

module.exports = mongoose.model('Availability', AvailabilitySchema); 