const DiagnosisHistory = require('../models/DiagnosisHistory');
const PatientProfile = require('../models/PatientProfile');

// CREATE
const createDiagnosisHistory = async (req, res) => {
  try {
    const { patient_id } = req.body;
    if (!patient_id) {
      return res.status(400).json({ error: 'patient_id is required' });
    }

    // First find the patient profile
    const patientProfile = await PatientProfile.findById(patient_id);
    if (!patientProfile) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    // Create diagnosis with completed_at timestamp
    const diagnosis = new DiagnosisHistory({
      ...req.body,
      patient_id, // This is now the patient profile ID
      completed_at: new Date() // Set completion timestamp
    });

    await diagnosis.save();

    // Update patient profile's care plan status
    await patientProfile.updateCarePlanOnboardingStatus();
    console.log('✅ PatientProfile updated after diagnosis creation');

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

// Exporting all functions
module.exports = {
  createDiagnosisHistory,
  getDiagnosisHistories,
  getDiagnosisHistoryById,
  updateDiagnosisHistory,
  deleteDiagnosisHistory
};
