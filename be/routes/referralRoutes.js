const express = require('express');
const router = express.Router();
const referralController = require('../controllers/referralController');
const { protect } = require('../middlewares/authMiddleware');

// Patient routes (require authentication)
router.post('/upload', protect, referralController.uploadMiddleware, referralController.uploadReferral);
router.get('/status', protect, referralController.getReferralStatus);

// Psychiatrist routes (require authentication + psychiatrist role)
router.get('/pending', protect, referralController.getPendingReferrals);
router.get('/document/:referralId', protect, referralController.getReferralDocument);
router.post('/verify/:referralId', protect, referralController.verifyReferral);
router.post('/reject/:referralId', protect, referralController.rejectReferral);

module.exports = router; 