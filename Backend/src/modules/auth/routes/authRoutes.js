const express = require('express');
const AuthController = require('../controllers/AuthController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateLogin } = require('../validators/authValidator');

const router = express.Router();

// Public routes
router.post('/login', validateLogin, AuthController.login);

// Registration from invitations
router.post('/register/client/:token', AuthController.registerFromInvitation);
router.post('/register/coach/:token', AuthController.registerCoachFromInvitation);

// Protected routes
router.get('/profile', authMiddleware, AuthController.getProfile);
router.post('/refresh', AuthController.refreshToken);
router.post('/logout', authMiddleware, AuthController.logout);

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    module: 'auth',
    status: 'OK',
    message: 'Auth module is ready',
    routes: [
      'POST /login',
      'POST /register/client/:token',
      'POST /register/coach/:token',
      'GET /profile',
      'POST /refresh',
      'POST /logout'
    ]
  });
});

module.exports = router;
