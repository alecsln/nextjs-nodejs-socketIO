const express = require('express');
const {
  sendMessage,
  getMessages,
  getConversations,
  markAsRead
} = require('../controllers/messageController');
const { authenticateToken } = require('../middleware/auth');
const { validate } = require('../utils/validation');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/', validate('sendMessage'), sendMessage);
router.get('/conversations', getConversations);
router.get('/:friendId', getMessages);
router.patch('/:friendId/read', markAsRead);

module.exports = router;
