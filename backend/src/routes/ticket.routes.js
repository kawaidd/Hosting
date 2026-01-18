const express = require('express');
const ticketController = require('../controllers/ticket.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', authMiddleware, ticketController.getUserTickets);
router.get('/:id', authMiddleware, ticketController.getTicket);
router.post('/', authMiddleware, ticketController.createTicket);
router.post('/:id/reply', authMiddleware, ticketController.addReply);
router.put('/:id/close', authMiddleware, ticketController.closeTicket);

module.exports = router;
