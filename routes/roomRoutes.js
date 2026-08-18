const express = require('express');
const authMiddleware = require('../middleware/auth');
const roomController = require('../controllers/roomController');

const router = express.Router();

router.post('/create', authMiddleware, roomController.createRoom);
router.get('/', roomController.getRooms);
router.get('/:roomId/messages', authMiddleware, roomController.getRoomMessages);
router.post('/:roomId/join', authMiddleware, roomController.joinRoom);
router.post('/:roomId/leave', authMiddleware, roomController.leaveRoom);

module.exports = router;
