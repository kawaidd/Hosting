const express = require('express');
const serverController = require('../controllers/server.controller');
const { authMiddleware } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/', authMiddleware, serverController.getUserServers);
router.get('/:id', authMiddleware, serverController.getServer);
router.post('/create', authMiddleware, serverController.createServer);
router.post('/:id/power', authMiddleware, serverController.powerAction);
router.delete('/:id', authMiddleware, serverController.deleteServer);

module.exports = router;
