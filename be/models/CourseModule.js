const mongoose = require('mongoose');

const CourseModuleSchema = new mongoose.Schema({
  courseId:     { type: mongoose.Types.ObjectId, ref: 'Course', required: true },
  title:        { type: String, required: true },
  description:  {type:String},
  duration:     String,
  content:      String
}, { timestamps: true });

module.exports = mongoose.model('CourseModule', CourseModuleSchema);