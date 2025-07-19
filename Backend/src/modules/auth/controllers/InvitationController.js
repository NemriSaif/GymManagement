const InvitationService = require('../services/InvitationService');
const AuthService = require('../services/AuthService');
const logger = require('../../../config/logger');

class InvitationController {
  /**
   * Admin creates invitation for new client
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createInvitation(req, res) {
    try {
      const { email } = req.body;
      const adminId = req.user.id;

      // Validate input
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required'
        });
      }

      // Create invitation
      const result = await InvitationService.createClientInvitation(email, adminId);

      res.status(201).json({
        success: true,
        message: 'Invitation created successfully',
        data: {
          email,
          token: result.invitation.token,
          expiresAt: result.expiresAt
        }
      });

    } catch (error) {
      logger.error('Create invitation error:', error);
      
      if (error.message.includes('already exists') || error.message.includes('active invitation')) {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create invitation'
      });
    }
  }

  /**
   * Validate invitation token (client checks before registration)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async validateInvitation(req, res) {
    try {
      const { token } = req.params;

      const invitation = await InvitationService.validateInvitation(token);

      res.json({
        success: true,
        data: {
          email: invitation.email,
          expiresAt: invitation.expires_at,
          isValid: true
        }
      });

    } catch (error) {
      logger.error('Validate invitation error:', error);

      res.status(400).json({
        success: false,
        message: error.message,
        data: {
          isValid: false
        }
      });
    }
  }

  /**
   * Client registers from invitation
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async registerFromInvitation(req, res) {
    try {
      const { token } = req.params;
      const userData = req.body;

      // Register user
      const result = await AuthService.registerFromInvitation(token, userData);

      res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: result
      });

    } catch (error) {
      logger.error('Register from invitation error:', error);

      if (error.message.includes('Invalid') || error.message.includes('expired') || error.message.includes('used')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      if (error.message.includes('already exists')) {
        return res.status(409).json({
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
   * Coach registers from invitation
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async registerCoachFromInvitation(req, res) {
    try {
      const { token } = req.params;
      const userData = req.body;

      // Register coach
      const result = await AuthService.registerCoachFromInvitation(token, userData);

      res.status(201).json({
        success: true,
        message: 'Coach registration successful',
        data: result
      });

    } catch (error) {
      logger.error('Register coach from invitation error:', error);

      if (error.message.includes('Invalid') || error.message.includes('expired') || error.message.includes('used')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      if (error.message.includes('already exists')) {
        return res.status(409).json({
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

  /**
   * Get all active invitations (Admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getActiveInvitations(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;

      const result = await InvitationService.getActiveInvitations({
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      logger.error('Get active invitations error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to get invitations'
      });
    }
  }
}

module.exports = new InvitationController();
