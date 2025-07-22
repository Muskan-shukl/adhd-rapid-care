const DiagnosisHistory = require('../models/DiagnosisHistory');

// CREATE
const createDiagnosisHistory = async (req, res) => {
  try {
    const { patient_id } = req.body;
    if (!patient_id) {
      return res.status(400).json({ error: 'patient_id is required' });
    }

    // Create diagnosis with completed_at timestamp
    const diagnosis = new DiagnosisHistory({
      ...req.body,
      patient_id,
      completed_at: new Date() // Set completion timestamp
    });

    await diagnosis.save();

    // Find and update patient profile directly
    const PatientProfile = require('../models/PatientProfile');
    const patientProfile = await PatientProfile.findOne({ user: patient_id });
    
    if (patientProfile) {
      await patientProfile.updateCarePlanOnboardingStatus();
      console.log('✅ PatientProfile updated after diagnosis creation');
    } else {
      console.log('⚠️ PatientProfile not found for user:', patient_id);
    }

    res.status(201).json(diagnosis);
  } catch (error) {
    console.error('Error creating diagnosis:', error);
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

// Exporting all functions
module.exports = {
  createDiagnosisHistory,
  getDiagnosisHistories,
  getDiagnosisHistoryById,
  updateDiagnosisHistory,
  deleteDiagnosisHistory
};
