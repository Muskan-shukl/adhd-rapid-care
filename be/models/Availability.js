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

// Schema for availability on a specific date (MULTIPLE time slots per date)
const DateAvailabilitySchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true
  },
  timeSlots: [{
  startTime: {
    type: String,
    required: true,
    match: /^(1[0-2]|0?[1-9]):[0-5][0-9]\s?(AM|PM)$/i
  },
  endTime: {
    type: String,
    required: true,
    match: /^(1[0-2]|0?[1-9]):[0-5][0-9]\s?(AM|PM)$/i
  },
    enabled: {
      type: Boolean,
      default: true
    }
  }],
  enabled: {
    type: Boolean,
    default: true
  }
}, { _id: false });

// Schema for weekly pattern (optional - for setting same time for all Mondays, etc.)
const WeeklyPatternSchema = new mongoose.Schema({
  dayOfWeek: {
    type: String,
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    required: true
  },
  startTime: {
    type: String,
    required: true,
    match: /^(1[0-2]|0?[1-9]):[0-5][0-9]\s?(AM|PM)$/i
  },
  endTime: {
    type: String,
    required: true,
    match: /^(1[0-2]|0?[1-9]):[0-5][0-9]\s?(AM|PM)$/i
  },
  enabled: {
    type: Boolean,
    default: true
  }
}, { _id: false });

const AvailabilitySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  timezone: { type: String, default: 'UTC' },
  slotDuration: { type: Number, default: 20 },
  breakDuration: { type: Number, default: 20 },
  dateAvailability: [DateAvailabilitySchema], // Specific dates with start/end time
  weeklyPatterns: [WeeklyPatternSchema], // Optional: patterns for all Mondays, etc.
  legacyAvailability: { type: Map, of: WeeklyAvailabilitySchema }, // Keep for backward compatibility
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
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

  // Validate date-based availability (if they exist)
  if (this.dateAvailability && Array.isArray(this.dateAvailability)) {
    for (const dateAvailability of this.dateAvailability) {
      if (dateAvailability.timeSlots && Array.isArray(dateAvailability.timeSlots)) {
        for (const timeSlot of dateAvailability.timeSlots) {
          if (timeSlot.startTime && timeSlot.endTime) {
        try {
          const start24 = convertTo24Hour(timeSlot.startTime);
          const end24 = convertTo24Hour(timeSlot.endTime);
          
          const startTime = new Date(`1970-01-01T${start24}:00`);
          const endTime = new Date(`1970-01-01T${end24}:00`);
          
          if (endTime <= startTime) {
            return next(new Error(`Invalid time slot for date ${dateAvailability.date}: end time must be after start time`));
          }
        } catch (error) {
          return next(new Error(`Invalid time format for date ${dateAvailability.date}`));
            }
          }
        }
      }
    }
  }

  // Validate weekly patterns (if they exist)
  if (this.weeklyPatterns && Array.isArray(this.weeklyPatterns)) {
    for (const pattern of this.weeklyPatterns) {
      if (pattern.startTime && pattern.endTime) {
        try {
          const start24 = convertTo24Hour(pattern.startTime);
          const end24 = convertTo24Hour(pattern.endTime);
          
          const startTime = new Date(`1970-01-01T${start24}:00`);
          const endTime = new Date(`1970-01-01T${end24}:00`);
          
          if (endTime <= startTime) {
            return next(new Error(`Invalid time slot for ${pattern.dayOfWeek}: end time must be after start time`));
          }
        } catch (error) {
          return next(new Error(`Invalid time format for ${pattern.dayOfWeek}`));
        }
      }
    }
  }

  next();
});

// Index for efficient queries
AvailabilitySchema.index({ userId: 1, "dateAvailability.date": 1 });

module.exports = mongoose.model('Availability', AvailabilitySchema); 