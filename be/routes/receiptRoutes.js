const express = require('express');
const router = express.Router();
const receiptController = require('../controllers/receiptController');
const { protect } = require('../middlewares/authMiddleware');

// Auto-download receipt (no auth required, uses secure token)
router.get('/download/:receiptNumber/:token', receiptController.autoDownloadReceipt);

// Patient routes (require authentication)
router.get('/', protect, receiptController.getPatientReceipts);
router.get('/:receiptId/download', protect, receiptController.downloadReceiptPDF);
router.post('/:receiptId/email', protect, receiptController.emailReceiptToPatient);

// System routes (for generating receipts after payment)
router.post('/generate-type1', receiptController.generateType1Receipt);

// Admin routes (require authentication + admin role)
router.get('/admin/all', protect, receiptController.getAllReceipts);
router.post('/admin/migrate-urls', protect, receiptController.migrateReceiptUrls);

module.exports = router; 