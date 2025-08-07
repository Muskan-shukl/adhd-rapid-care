const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middlewares/authMiddleware');

// POST /api/payments/create-checkout-session
router.post('/create-checkout-session', paymentController.createCheckoutSession);

// POST /api/payments/webhook - Stripe webhook handler
router.post(
    '/webhook',
    express.raw({ type: 'application/json' }),
    paymentController.handleWebhook
);

// GET /api/payments/session-user/:sessionId
router.get('/session-user/:sessionId', paymentController.getUserBySessionId);

// GET /api/payments/patient/:userId/latest
router.get('/patient/:userId/latest', paymentController.getLatestPaymentForPatient);

// POST /api/payments/create-reschedule-session
router.post('/create-reschedule-session', paymentController.createRescheduleSession);

// GET /api/payments/session/:sessionId
router.get('/session/:sessionId', paymentController.getPaymentBySessionId);

// Cancel subscription
router.post('/cancel-subscription', protect, paymentController.cancelSubscription);

module.exports = router;
