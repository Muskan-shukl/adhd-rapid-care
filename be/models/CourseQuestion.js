const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const QuestionSchema = new Schema({
  courseId: { type: Types.ObjectId, ref: 'Course', required: true, index: true },
  moduleId: { type: Types.ObjectId, ref: 'CourseModule', required: true, index: true },
  question: { type: String, required: true },
  

  // Fixed 4-option format
  options: {
    a: { type: String, required: true },
    b: { type: String, required: true },
    c: { type: String, required: true },
    d: { type: String, required: true }
  },

  // Store correct answer as 'a', 'b', 'c', or 'd'
  correctOption: { 
    type: String, 
    enum: ['a', 'b', 'c', 'd'], 
    required: true 
  }

}, { timestamps: true });

module.exports = mongoose.model('Question', QuestionSchema);