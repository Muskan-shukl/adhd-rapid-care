const mongoose = require('mongoose');

const { Schema, Types } = mongoose;

const CertificateSchema = new Schema({
  userId:   { type: Types.ObjectId, ref: 'User', required: true },
  courseId: { type: Types.ObjectId, ref: 'Course', required: true },
}, { timestamps: true });


module.exports = mongoose.model('Certificate', CertificateSchema);