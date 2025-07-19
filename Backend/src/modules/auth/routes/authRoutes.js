const express = require('express');
const AuthController = require('../controllers/AuthController');
const authMiddleware = require('../middleware/authMiddleware');
const { validateLogin } = require('../validators/authValidator');
const invitationRoutes = require('./invitationRoutes');

const router = express.Router();

// Invitation routes
router.use('/invitations', invitationRoutes);

// Public routes
router.post('/login', validateLogin, AuthController.login);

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
      'GET /profile',
      'POST /refresh',
      'POST /logout',
      'POST /invitations/invite-client',
      'GET /invitations/invitations',
      'GET /invitations/validate-invitation/:token',
      'POST /invitations/register/:token'
    ]
  });
});

module.exports = router;
