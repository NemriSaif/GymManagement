const AuthService = require('../services/AuthService');
const logger = require('../../../config/logger');

class AuthController {
  /**
   * Login endpoint
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware
   */
  async login(req, res, next) {
    try {
      const { email, password } = req.body;

      // Validate required fields
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'Email and password are required'
        });
      }

      // Attempt login
      const result = await AuthService.login(email, password);

      logger.info(`User logged in: ${email}`, {
        userId: result.user.id,
        role: result.user.role
      });

      res.json({
        success: true,
        message: 'Login successful',
        ...result
      });
    } catch (error) {
      logger.error('Login error:', error);
      
      if (error.message === 'Invalid credentials') {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password'
        });
      }

      if (error.message.includes('blocked')) {
        return res.status(403).json({
          success: false,
          message: error.message
        });
      }

      next(error);
    }
  }

  /**
   * Get user profile
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware
   */
  async getProfile(req, res, next) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'No token provided'
        });
      }

      const user = await AuthService.getProfile(token);

      res.json({
        success: true,
        data: { user }
      });
    } catch (error) {
      logger.error('Get profile error:', error);
      
      if (error.message.includes('token') || error.message.includes('blocked')) {
        return res.status(401).json({
          success: false,
          message: error.message
        });
      }

      next(error);
    }
  }

  /**
   * Refresh token
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   * @param {Function} next - Express next middleware
   */
  async refreshToken(req, res, next) {
    try {
      const token = req.headers.authorization?.replace('Bearer ', '');
      
      if (!token) {
        return res.status(401).json({
          success: false,
          message: 'No token provided'
        });
      }

      const result = await AuthService.refreshToken(token);

      res.json({
        success: true,
        message: 'Token refreshed successfully',
        data: result
      });
    } catch (error) {
      logger.error('Refresh token error:', error);
      
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired token'
      });
    }
  }

  /**
   * Logout endpoint (client-side token removal)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async logout(req, res) {
    try {
      // In a stateless JWT system, logout is handled client-side
      // Here we can log the logout event
      logger.info('User logged out', {
        userId: req.user?.id,
        timestamp: new Date().toISOString()
      });

      res.json({
        success: true,
        message: 'Logged out successfully'
      });
    } catch (error) {
      logger.error('Logout error:', error);
      
      res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  }

  /**
   * Register client from invitation
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async registerFromInvitation(req, res) {
    try {
      const { token } = req.params; // Get token from URL path
      const userData = req.body;

      const result = await AuthService.registerFromInvitation(token, userData);

      res.status(201).json({
        success: true,
        message: 'Client registration successful',
        data: result
      });

    } catch (error) {
      logger.error('Register from invitation error:', error);
      
      if (error.message.includes('invalid') || error.message.includes('expired') || error.message.includes('used')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Registration failed'
      });
    }
  }

  /**
   * Register coach from invitation
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async registerCoachFromInvitation(req, res) {
    try {
      const { token } = req.params; // Get token from URL path
      const userData = req.body;

      const result = await AuthService.registerCoachFromInvitation(token, userData);

      res.status(201).json({
        success: true,
        message: 'Coach registration successful',
        data: result
      });

    } catch (error) {
      logger.error('Register coach from invitation error:', error);
      
      if (error.message.includes('invalid') || error.message.includes('expired') || error.message.includes('used')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Coach registration failed'
      });
    }
  }
}

module.exports = new AuthController();
