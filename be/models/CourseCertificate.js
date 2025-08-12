// models/Certificate.js
const mongoose = require('mongoose');
const { Schema, Types } = mongoose;

const CertificateSchema = new Schema({
  userId:   { type: Types.ObjectId, ref: 'User', required: true, index: true },
  courseId: { type: Types.ObjectId, ref: 'Course', required: true, index: true },
  subscriptionId: { type: Types.ObjectId, ref: 'CourseSubscription', required: true, index: true },

  // certificate details
  certificateNumber: { type: String, required: true, unique: true }, // e.g., "CERT-2025-0001"
  issuedOn: { type: Date, default: Date.now },
  validUntil: { type: Date }, // optional (if it expires)
  grade: { type: String },    // e.g., "A", "B", "Pass", etc.
  scorePercent: { type: Number, min: 0, max: 100 }, // final course score

  // optional display fields
  studentName: { type: String, required: true },
  courseTitle: { type: String, required: true },

  // design/template info
  templateId: { type: Types.ObjectId, ref: 'CertificateTemplate' }, // optional
  pdfUrl: { type: String }, // if you generate a downloadable PDF

  // verification
  verificationCode: { type: String, required: true, unique: true } // short code for verification page
}, { timestamps: true });

CertificateSchema.index({ userId: 1, courseId: 1 }, { unique: true });

module.exports = mongoose.model('Certificate', CertificateSchema);
