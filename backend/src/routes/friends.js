const express = require('express');
const {
  sendFriendRequest,
  respondToFriendRequest,
  getFriendRequests,
  getFriends,
  removeFriend
} = require('../controllers/friendController');
const { authenticateToken } = require('../middleware/auth');
const { validate } = require('../utils/validation');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

router.post('/request', validate('friendRequest'), sendFriendRequest);
router.patch('/request/:requestId', respondToFriendRequest);
router.get('/requests', getFriendRequests);
router.get('/', getFriends);
router.delete('/:friendId', removeFriend);

module.exports = router;
