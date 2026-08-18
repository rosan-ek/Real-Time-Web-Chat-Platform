const express = require('express');
const authMiddleware = require('../middleware/auth');
const messageController = require('../controllers/messageController');

const router = express.Router();

router.post('/send', authMiddleware, messageController.sendMessage);
router.put('/:messageId', authMiddleware, messageController.editMessage);
router.delete('/:messageId', authMiddleware, messageController.deleteMessage);

module.exports = router;
