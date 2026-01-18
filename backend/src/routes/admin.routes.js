const express = require('express');
const adminController = require('../controllers/admin.controller');
const { authMiddleware, adminMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(authMiddleware);
router.use(adminMiddleware);

router.get('/users', adminController.getAllUsers);
router.get('/subscriptions', adminController.getAllSubscriptions);
router.get('/servers', adminController.getAllServers);
router.get('/tickets', adminController.getAllTickets);
router.post('/tickets/:id/reply', adminController.replyToTicket);
router.put('/users/:id/role', adminController.updateUserRole);
router.delete('/users/:id', adminController.deleteUser);

module.exports = router;
