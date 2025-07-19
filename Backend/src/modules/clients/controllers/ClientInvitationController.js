const ClientInvitationService = require('../services/ClientInvitationService');
const AuthService = require('../../auth/services/AuthService');
const logger = require('../../../config/logger');

class ClientInvitationController {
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
      const result = await ClientInvitationService.createClientInvitation(email, adminId);

      res.status(201).json({
        success: true,
        message: 'Client invitation created successfully',
        data: {
          email,
          token: result.invitation.token,
          expiresAt: result.expiresAt
        }
      });

    } catch (error) {
      logger.error('Create client invitation error:', error);
      
      if (error.message.includes('already exists') || error.message.includes('active invitation')) {
        return res.status(409).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create client invitation'
      });
    }
  }

  /**
   * Validate invitation token
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async validateInvitation(req, res) {
    try {
      const { token } = req.params;

      if (!token) {
        return res.status(400).json({
          success: false,
          message: 'Invitation token is required'
        });
      }

      const invitation = await ClientInvitationService.validateInvitation(token);

      res.json({
        success: true,
        message: 'Invitation token is valid',
        data: {
          email: invitation.email,
          role: invitation.role,
          expires_at: invitation.expires_at
        }
      });

    } catch (error) {
      logger.error('Validate invitation error:', error);

      if (error.message.includes('Invalid') || error.message.includes('expired')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to validate invitation'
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
        message: 'Client registration successful',
        data: result
      });

    } catch (error) {
      logger.error('Register client from invitation error:', error);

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
        message: 'Client registration failed'
      });
    }
  }

  /**
   * Get all active client invitations (Admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getActiveInvitations(req, res) {
    try {
      const { page = 1, limit = 10 } = req.query;

      const result = await ClientInvitationService.getActiveInvitations({
        page: parseInt(page),
        limit: parseInt(limit)
      });

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      logger.error('Get active client invitations error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to get client invitations'
      });
    }
  }
}

module.exports = new ClientInvitationController();
