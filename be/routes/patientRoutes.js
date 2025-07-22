const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const {
  createPatientProfile,
  getMyProfile,
  updateProfile,
  uploadProfileImage,
  getNotifications,
  getSessions,
  getPatientAssignedPsychiatrist,
  getAssignedNurse
} = require('../controllers/patientController');

// Protected routes
router.post('/profile', protect, createPatientProfile);
router.get('/my-profile', protect, getMyProfile);
router.put('/my-profile', protect, updateProfile);
router.post('/upload-profile-image', protect, uploadProfileImage);
router.get('/:patientId/notifications', protect, getNotifications);
router.get('/:patientId/sessions', protect, getSessions);
router.get('/:patientId/assigned-psychiatrist', protect, getPatientAssignedPsychiatrist);
router.get('/:patientId/assigned-nurse', protect, getAssignedNurse);

module.exports = router;