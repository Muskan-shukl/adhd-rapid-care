const express = require('express');
const router = express.Router();
const officialReceiptController = require('../controllers/officialReceiptController');
const { protect } = require('../middlewares/authMiddleware');

// Patient routes (require authentication)
router.get('/', protect, officialReceiptController.getPatientOfficialReceipts);
router.get('/:receiptId/download', protect, officialReceiptController.downloadOfficialReceiptPDF);

// System routes (for generating receipts after consultation completion)
router.post('/generate', officialReceiptController.generateOfficialServiceReceipt);

// Admin routes (require authentication + admin role)
router.get('/admin/all', protect, officialReceiptController.getAllOfficialReceipts);

module.exports = router; 