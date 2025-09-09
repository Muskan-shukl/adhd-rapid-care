const mongoose = require('mongoose');

const DiagnosisHistorySchema = new mongoose.Schema({
  // ADHD Diagnosis
  patient_id: { type: mongoose.Schema.Types.ObjectId, ref: 'PatientProfile', required: true },
  diagnosis_date: { type: String,required: true },
  diagnosing_doctor_name: { type: String, required: true },
  diagnosing_clinic_name: { type: String },
  adhd_type: {
    type: String,
    enum: ['inattentive', 'hyperactive', 'combined', 'unknown'],
    required: true,
  },
  diagnosis_document_url: { type: String },

  // Medication Info
  medication_name: { type: String },
  dosage: { type: String },
  frequency: {
    type: String,
    enum: ['Once daily', 'Twice daily', 'Three times daily', 'As needed'],
  },
  prescribing_doctor_name: { type: String },
  prescribing_doctor_contact: { type: String },
  last_prescription_date: { type: String},
  prescription_document_url: { type: String },
  other_medications: [String],
  known_allergies: [String],
  medical_conditions: [String],

  // GP Info
  gp_name: { type: String },
  gp_clinic: { type: String },
  gp_phone: { type: String },
  last_visit_date: { type: String },
  // Functional Assessment
  symptom_management: { type: Number, min: 1, max: 10 },
  work_impact: { type: Number, min: 1, max: 10 },
  study_impact: { type: Number, min: 1, max: 10 },
  sleep_quality: { type: Number, min: 1, max: 10 },
  mood: { type: Number, min: 1, max: 10 },
  lifestyle: { type: Number, min: 1, max: 10 },
  help_needed: { type: String },

  // Preferences
  session_preference: {
    type: String,
    enum: ['video', 'audio', 'chat', 'phone'],
    default: 'video',
  },
  preferred_appointment_times: [String],
  timezone: { type: String },

  // Completion Timestamp
  completed_at: { type: Date, default: Date.now }
}, {
  timestamps: true
});



// Post-save hook to update PatientProfile when DiagnosisHistory is saved
DiagnosisHistorySchema.post('save', async function(doc) {
  try {
    console.log('🔄 DiagnosisHistory saved, updating PatientProfile...');
    const PatientProfile = require('./PatientProfile');
    const User = require('./user');
    
    // First try to find the patient profile
    let patientProfile = await PatientProfile.findById(doc.patient_id);
    
    if (!patientProfile) {
      console.log('⚠️ PatientProfile not found, trying to find by user ID...');
      // Try to find the user associated with this diagnosis
      const user = await User.findById(doc.patient_id);
      if (user) {
        console.log('✅ Found user, creating patient profile...');
        // Create a new patient profile
        patientProfile = await PatientProfile.create({
          user: user._id,
          name: user.name,
          email: user.email,
          dateOfBirth: null,
          countryCode: null,
          phone: user.phone,
          emergencyContact: { name: null, phone: null },
          medicalHistory: {},
          intakeStatus: 'pending',
          assignedPsychiatrist: null,
          care_plan_onboarding_completed: false,
          subscription_status: 'active',
          preferred_session_type: doc.session_preference || 'video',
          preferred_appointment_times: doc.preferred_appointment_times || []
        });
        console.log('✅ Created new patient profile:', patientProfile._id);
      } else {
        console.log('❌ No user found for ID:', doc.patient_id);
        return;
      }
    }

    // Update the care plan status
    await patientProfile.updateCarePlanOnboardingStatus();
    console.log('✅ PatientProfile updated after DiagnosisHistory save');

  } catch (error) {
    console.error('❌ Error updating PatientProfile after DiagnosisHistory save:', error);
  }
});

const DiagnosisHistory = mongoose.model('DiagnosisHistory', DiagnosisHistorySchema);

module.exports = DiagnosisHistory;
