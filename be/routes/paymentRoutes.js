const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

// POST /api/payments/create-checkout-session
router.post('/create-checkout-session', paymentController.createCheckoutSession);

// POST /api/payments/webhook - Stripe webhook handler
router.post('/webhook', express.raw({ type: 'application/json' }), paymentController.handleWebhook);



module.exports = router;
