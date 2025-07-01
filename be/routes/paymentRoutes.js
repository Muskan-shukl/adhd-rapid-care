const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// POST /api/payments/create-checkout-session
router.post('/create-checkout-session', paymentController.createCheckoutSession);

// POST /api/payments/webhook - Stripe webhook handler
router.post('/webhook', paymentController.handleWebhook);
router.get('/session-user/:sessionId', paymentController.getUserBySessionId);

// GET /api/payments/patient/:userId/latest
router.get('/patient/:userId/latest', paymentController.getLatestPaymentForPatient);

module.exports = router;
