const express = require('express');
const router = express.Router();
const { protect } = require('../middlewares/authMiddleware');
const nurseController = require('../controllers/nurseController');

// Nurse profile routes
router.get('/profile', protect, nurseController.getNurseProfile);
router.post('/profile', protect, nurseController.updateNurseProfile);

module.exports = router; 