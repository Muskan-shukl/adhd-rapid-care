const mongoose = require('mongoose');

const CourseSchema = new mongoose.Schema({
  title: { type: String, required: true },
  order: { type: Number },
  courseduration: String,
  certification: String,
  passRequirement: String ,
  overview:String,
  description: String
}, { timestamps: true });


module.exports = mongoose.model('Course', CourseSchema);