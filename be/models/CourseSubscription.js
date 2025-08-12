const mongoose = require('mongoose');
const { Schema, Types } = mongoose;


const ProgressEntrySchema = new Schema({
  moduleId:  { type: Types.ObjectId, ref: 'CourseModule', required: true },
  enteredOn: { type: Date, default: Date.now },
  assessment: {
    attemptId: { type: Types.ObjectId, ref: 'Attempt' },
    attempts:  { type: Number, default: 0 },
    percent:   { type: Number, min: 0, max: 100 },
    passed:    { type: Boolean, default: false },
    passedOn:  { type: Date }
  },

  status: { type: String, enum: ['locked','open','in_progress','completed'], default: 'in_progress' }
}, { _id: false });


const CourseSubscriptionSchema = new Schema({
  userId:   { type: Types.ObjectId, ref: 'User', required: true, index: true },
  courseId: { type: Types.ObjectId, ref: 'Course', required: true, index: true },
  progress: { type: [ProgressEntrySchema], default: [] },
  isCompleted: { type: Boolean, default: false },
  progressPercent: { type: Number, default: 0, min: 0, max: 100 },
  subscribedAt: { type: Date, default: Date.now }
}, { timestamps: true });


module.exports = mongoose.model('CourseSubscription', CourseSubscriptionSchema);