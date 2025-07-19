const InvitationToken = require('../models/InvitationToken');
const User = require('../../users/models/User');
const logger = require('../../../config/logger');
const EmailService = require('../../../services/EmailService');

class InvitationService {
  /**
   * Create invitation for new client
   * @param {string} email - Client email from paper form
   * @param {string} adminId - Admin who is creating the invitation
   * @returns {Object} Invitation token and link
   */
  async createClientInvitation(email, adminId) {
    try {
      // Check if email already has an active invitation
      const existingInvitation = await InvitationToken.findOne({
        where: {
          email: email.toLowerCase(),
          is_used: false,
          expires_at: {
            [require('sequelize').Op.gt]: new Date()
          }
        }
      });

      if (existingInvitation) {
        throw new Error('An active invitation already exists for this email');
      }

      // Check if user already exists
      const existingUser = await User.findOne({
        where: { email: email.toLowerCase() }
      });

      if (existingUser) {
        throw new Error('User with this email already exists');
      }

      // Generate secure token
      const token = InvitationToken.generateToken();
      
      // Create invitation (expires in 7 days)
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7);

      const invitation = await InvitationToken.create({
        email: email.toLowerCase(),
        token,
        created_by: adminId,
        expires_at: expiresAt
      });

      // Get admin details for email
      const admin = await User.findByPk(adminId);
      const adminName = admin ? admin.name : 'Gym Administrator';

      // Send invitation email
      try {
        await EmailService.sendInvitationEmail(email.toLowerCase(), token, adminName);
        logger.info(`Invitation email sent successfully to ${email}`);
      } catch (emailError) {
        logger.error(`Failed to send invitation email to ${email}:`, emailError.message);
        // Don't throw error here - invitation is created but email failed
        // You might want to update invitation status or retry logic here
      }

      logger.info(`Invitation created for ${email}`, {
        adminId,
        token: token.substring(0, 8) + '...', // Log only part of token for security
        expiresAt
      });

      return {
        invitation,
        emailSent: true, // You could track this based on email success
        expiresAt
      };

    } catch (error) {
      logger.error('Error creating invitation:', error);
      throw error;
    }
  }

  /**
   * Validate invitation token
   * @param {string} token - Invitation token
   * @returns {Object} Invitation details if valid
   */
  async validateInvitation(token) {
    try {
      const invitation = await InvitationToken.findOne({
        where: { token }
      });

      if (!invitation) {
        throw new Error('Invalid invitation token');
      }

      if (!invitation.isValid()) {
        const reason = invitation.is_used ? 'already used' : 'expired';
        throw new Error(`Invitation token is ${reason}`);
      }

      logger.info(`Invitation validated for ${invitation.email}`, {
        token: token.substring(0, 8) + '...'
      });

      return invitation;

    } catch (error) {
      logger.error('Error validating invitation:', error);
      throw error;
    }
  }

  /**
   * Mark invitation as used after successful registration
   * @param {string} token - Invitation token
   * @param {string} userId - ID of registered user
   */
  async markInvitationAsUsed(token, userId) {
    try {
      const invitation = await InvitationToken.findOne({
        where: { token }
      });

      if (invitation) {
        await invitation.markAsUsed(userId);
        
        logger.info(`Invitation marked as used`, {
          email: invitation.email,
          userId,
          token: token.substring(0, 8) + '...'
        });
      }

    } catch (error) {
      logger.error('Error marking invitation as used:', error);
      throw error;
    }
  }

  /**
   * Get all active invitations (Admin only)
   * @param {Object} options - Query options
   * @returns {Array} List of invitations
   */
  async getActiveInvitations({ page = 1, limit = 10 }) {
    try {
      const offset = (page - 1) * limit;

      const { count, rows } = await InvitationToken.findAndCountAll({
        where: {
          is_used: false,
          expires_at: {
            [require('sequelize').Op.gt]: new Date()
          }
        },
        include: [
          {
            model: User,
            as: 'creator',
            attributes: ['id', 'name', 'email']
          }
        ],
        order: [['created_at', 'DESC']],
        limit,
        offset
      });

      return {
        invitations: rows,
        pagination: {
          total: count,
          page,
          limit,
          totalPages: Math.ceil(count / limit)
        }
      };

    } catch (error) {
      logger.error('Error getting active invitations:', error);
      throw error;
    }
  }
}

module.exports = new InvitationService();
