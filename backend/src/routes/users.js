const express = require('express');
const {
  searchUsers,
  updateProfile,
  getUserById
} = require('../controllers/userController');
const { authenticateToken } = require('../middleware/auth');
const { validate } = require('../utils/validation');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

router.get('/search', searchUsers);
router.patch('/profile', validate('updateProfile'), updateProfile);
router.get('/:userId', getUserById);

module.exports = router;
