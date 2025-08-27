const mongoose = require('mongoose');
const { Schema, Types } = mongoose;


const ProgressEntrySchema = new Schema(
  {
    moduleId:   { type: Types.ObjectId, ref: 'CourseModule',required: true },
    status:     { type: String, enum: ['locked','live','completed','available'], default: 'locked' },
    openedAt:   { type: Date },
    startedAt:  { type: Date },
    completedAt:{ type: Date, alias: 'finishedOn' }
  },
  { _id: false }
);

const CourseSubscriptionSchema = new Schema({
  userId:   { type: Types.ObjectId, ref: 'User', required: true, unique:true },
  courseId: { type: Types.ObjectId, ref: 'Course', required: true},
  assignOn: { type: Date, default: Date.now },
  progress: { type: [ProgressEntrySchema], default: [] },
  isCompleted: { type: Boolean, default: false },
  CertificateId: { type: Types.ObjectId, ref: 'Certificate'}
}, { timestamps: true });




module.exports = mongoose.model('CourseSubscription', CourseSubscriptionSchema);