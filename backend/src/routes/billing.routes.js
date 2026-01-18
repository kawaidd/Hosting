const express = require('express');
const billingController = require('../controllers/billing.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/plans', billingController.getPlans);
router.get('/subscriptions', authMiddleware, billingController.getUserSubscriptions);
router.post('/subscribe', authMiddleware, billingController.createSubscription);
router.delete('/subscriptions/:id', authMiddleware, billingController.cancelSubscription);

module.exports = router;
