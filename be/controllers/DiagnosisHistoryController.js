const DiagnosisHistory = require('../models/DiagnosisHistory');
const PatientProfile = require('../models/PatientProfile');
const User = require('../models/user'); // Added missing import

// CREATE
const createDiagnosisHistory = async (req, res) => {
  try {
    const { patient_id } = req.body;
    if (!patient_id) {
      return res.status(400).json({ error: 'patient_id is required' });
    }

    // First find or create the patient profile
    let patientProfile = await PatientProfile.findById(patient_id);
    
    if (!patientProfile) {
      // Try to find by user ID
      const user = await User.findById(patient_id);
      if (!user) {
        return res.status(404).json({ error: 'Neither patient profile nor user found' });
      }

      // Create new patient profile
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
        preferred_session_type: req.body.session_preference || 'video',
        preferred_appointment_times: req.body.preferred_appointment_times || [],
        lastQuestionSetSent: 0
      });

      console.log('Created new patient profile:', patientProfile._id);
    }

    // Create diagnosis with completed_at timestamp
    const diagnosis = new DiagnosisHistory({
      ...req.body,
      patient_id: patientProfile._id, // Use the profile ID
      completed_at: new Date() // Set completion timestamp
    });

    await diagnosis.save();

    // Wait for the diagnosis to be fully saved before updating profile
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Update patient profile's care plan status
    try {
      await patientProfile.updateCarePlanOnboardingStatus();
      console.log('✅ PatientProfile updated after diagnosis creation');
    } catch (updateError) {
      console.error('Error updating patient profile:', updateError);
      // Don't fail the request if profile update fails
    }

    res.status(201).json(diagnosis);
  } catch (error) {
    console.error('Error creating diagnosis history:', error);
    res.status(400).json({ error: error.message });
  }
};

// READ ALL (optionally by patient)
const getDiagnosisHistories = async (req, res) => {
  try {
    const filter = {};
    if (req.query.patient_id) {
      filter.patient_id = req.query.patient_id;
    }
    const histories = await DiagnosisHistory.find(filter).sort({ createdAt: -1 });
    res.status(200).json(histories);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// READ ONE BY ID
const getDiagnosisHistoryById = async (req, res) => {
  try {
    const diagnosis = await DiagnosisHistory.findById(req.params.id);
    if (!diagnosis) {
      return res.status(404).json({ error: 'Diagnosis history not found' });
    }
    res.status(200).json(diagnosis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// UPDATE
const updateDiagnosisHistory = async (req, res) => {
  try {
    const diagnosis = await DiagnosisHistory.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!diagnosis) {
      return res.status(404).json({ error: 'Diagnosis history not found' });
    }
    res.status(200).json(diagnosis);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// DELETE
const deleteDiagnosisHistory = async (req, res) => {
  try {
    const result = await DiagnosisHistory.findByIdAndDelete(req.params.id);
    if (!result) {
      return res.status(404).json({ error: 'Diagnosis history not found' });
    }
    res.status(200).json({ message: 'Deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get diagnosis history by patient ID
const getDiagnosisHistoryByPatientId = async (req, res) => {
  try {
    const { patientId } = req.params;
    if (!patientId) {
      return res.status(400).json({ error: 'Patient ID is required' });
    }

    const diagnosis = await DiagnosisHistory.findOne({ patient_id: patientId }).sort({ createdAt: -1 });
    if (!diagnosis) {
      return res.status(404).json({ error: 'No diagnosis history found for this patient' });
    }
    res.status(200).json(diagnosis);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Exporting all functions
module.exports = {
  createDiagnosisHistory,
  getDiagnosisHistories,
  getDiagnosisHistoryById,
  getDiagnosisHistoryByPatientId,
  updateDiagnosisHistory,
  deleteDiagnosisHistory
};
