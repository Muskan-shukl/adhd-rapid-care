const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
  getPatientsForDoctor, 
  getAssessmentsByDoctorId, 
  getPrescriptionsByDoctorId, 
  createPrescription,
  getDashboardMetrics,
  getTodaySessionsByDoctorId
} = require('../controllers/doctorController');

router.get('/patient/:doctorId', protect, getPatientsForDoctor);
router.get('/:doctorId/assessments', protect, getAssessmentsByDoctorId);
router.get('/:doctorId/prescriptions', protect, getPrescriptionsByDoctorId);
router.post('/:doctorId/prescriptions', protect, createPrescription);

// New dashboard endpoints
router.get('/:doctorId/dashboard-metrics', protect, getDashboardMetrics);
router.get('/:doctorId/today-sessions', protect, getTodaySessionsByDoctorId);

module.exports = router; 