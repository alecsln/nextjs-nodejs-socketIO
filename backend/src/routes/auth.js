const express = require('express');
const { register, login, logout, getProfile } = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { validate } = require('../utils/validation');

const router = express.Router();

// Public routes
router.post('/register', validate('register'), register);
router.post('/login', validate('login'), login);

// Protected routes
router.post('/logout', authenticateToken, logout);
router.get('/profile', authenticateToken, getProfile);

module.exports = router;
