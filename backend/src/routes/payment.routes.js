const express = require('express');
const paymentController = require('../controllers/payment.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.post('/webhook', express.raw({ type: 'application/json' }), paymentController.handleWebhook);
router.post('/create-payment-intent', authMiddleware, paymentController.createPaymentIntent);

module.exports = router;
