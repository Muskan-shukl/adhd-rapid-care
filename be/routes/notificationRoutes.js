const express = require('express');
const router = express.Router();
const { getPatientNotifications } = require('../controllers/notificationController');
const { protect } = require('../middlewares/authMiddleware');

router.get('/patients/:id/notifications', protect, getPatientNotifications);

module.exports = router; 