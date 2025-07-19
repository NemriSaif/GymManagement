const InvitationToken = require('../../auth/models/InvitationToken');
const User = require('../../users/models/User');
const logger = require('../../../config/logger');
const EmailService = require('../../../services/EmailService');

class ClientInvitationService {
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
          role: 'client',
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
        role: 'client',
        created_by: adminId,
        expires_at: expiresAt
      });

      // Send invitation email
      await this.sendClientInvitationEmail({
        email: invitation.email,
        token: invitation.token
      });

      logger.info(`Client invitation created for: ${email}`, {
        invitationId: invitation.id,
        adminId,
        expiresAt
      });

      return {
        success: true,
        invitation: {
          id: invitation.id,
          email: invitation.email,
          token: invitation.token
        },
        expiresAt
      };

    } catch (error) {
      logger.error('Error creating client invitation:', error);
      throw error;
    }
  }

  /**
   * Send client invitation email
   * @param {Object} invitationData - Contains email and token
   */
  async sendClientInvitationEmail(invitationData) {
    try {
      const { email, token } = invitationData;
      
      const registrationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/register?token=${token}`;
      
      const emailData = {
        to: email,
        subject: '🎯 Complete Your Gym Registration',
        html: this.generateClientInvitationHTML(email, registrationUrl),
        text: this.generateClientInvitationText(email, registrationUrl)
      };

      await EmailService.sendEmail(emailData);
      
      logger.info(`Client invitation email sent to: ${email}`);
    } catch (error) {
      logger.error('Error sending client invitation email:', error);
      throw error;
    }
  }

  /**
   * Generate HTML email template for client invitation
   */
  generateClientInvitationHTML(email, registrationUrl) {
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
          .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
          .button { display: inline-block; background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
          .footer { text-align: center; margin-top: 30px; color: #666; font-size: 0.9em; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎯 Welcome to Our Gym!</h1>
          </div>
          <div class="content">
            <h2>Complete Your Registration</h2>
            
            <p>Hello there!</p>
            
            <p>Thank you for your interest in joining our gym! We've received your paper registration form and we're excited to welcome you to our fitness community.</p>
            
            <p>To complete your registration and access your digital account, please click the button below:</p>
            
            <div style="text-align: center;">
              <a href="${registrationUrl}" class="button">Complete Registration</a>
            </div>
            
            <p>Once registered, you'll be able to:</p>
            <ul>
              <li>📅 Book fitness classes and sessions</li>
              <li>💪 Track your workout progress</li>
              <li>👥 Connect with trainers and other members</li>
              <li>📱 Access our mobile-friendly platform</li>
            </ul>
            
            <p><strong>Important:</strong> This registration link will expire in 7 days for security reasons.</p>
            
            <p>If you have any questions or need assistance, please don't hesitate to contact our front desk.</p>
            
            <p>We look forward to seeing you at the gym!</p>
            
            <p>Best regards,<br>
            The Gym Team</p>
          </div>
          <div class="footer">
            <p>This email was sent to ${email}</p>
            <p>If you didn't sign up for our gym, please ignore this email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate text email template for client invitation
   */
  generateClientInvitationText(email, registrationUrl) {
    return `
Welcome to Our Gym!

Hello there!

Thank you for your interest in joining our gym! We've received your paper registration form and we're excited to welcome you to our fitness community.

To complete your registration and access your digital account, please visit:
${registrationUrl}

Once registered, you'll be able to:
- Book fitness classes and sessions
- Track your workout progress  
- Connect with trainers and other members
- Access our mobile-friendly platform

IMPORTANT: This registration link will expire in 7 days for security reasons.

If you have any questions or need assistance, please don't hesitate to contact our front desk.

We look forward to seeing you at the gym!

Best regards,
The Gym Team

---
This email was sent to ${email}
If you didn't sign up for our gym, please ignore this email.
    `;
  }

  /**
   * Validate invitation token
   * @param {string} token - Invitation token
   * @returns {Promise<Object>} Invitation data if valid
   */
  async validateInvitation(token) {
    try {
      const invitation = await InvitationToken.findOne({
        where: {
          token,
          role: 'client',
          is_used: false
        }
      });

      if (!invitation) {
        throw new Error('Invalid or expired invitation token');
      }

      if (!invitation.isValid()) {
        throw new Error('Invitation token has expired');
      }

      return invitation;
    } catch (error) {
      logger.error('Error validating invitation:', error);
      throw error;
    }
  }

  /**
   * Mark invitation as used
   * @param {string} token - Invitation token
   * @param {number} userId - ID of the user who used the invitation
   */
  async markInvitationAsUsed(token, userId) {
    try {
      const invitation = await InvitationToken.findOne({
        where: {
          token,
          role: 'client',
          is_used: false
        }
      });

      if (!invitation) {
        throw new Error('Invitation not found');
      }

      await invitation.markAsUsed(userId);
      
      logger.info(`Client invitation marked as used: ${token}`);
    } catch (error) {
      logger.error('Error marking invitation as used:', error);
      throw error;
    }
  }

  /**
   * Get active client invitations with pagination
   * @param {Object} options - Pagination options
   * @returns {Promise<Object>} Paginated invitations
   */
  async getActiveInvitations(options = {}) {
    try {
      const { page = 1, limit = 10 } = options;
      const offset = (page - 1) * limit;

      const result = await InvitationToken.findAndCountAll({
        where: {
          role: 'client',
          is_used: false
        },
        order: [['created_at', 'DESC']],
        limit: parseInt(limit),
        offset: parseInt(offset),
        attributes: ['id', 'email', 'created_at', 'expires_at']
      });

      return {
        invitations: result.rows,
        total: result.count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(result.count / limit)
      };
    } catch (error) {
      logger.error('Error getting active invitations:', error);
      throw error;
    }
  }
}

module.exports = new ClientInvitationService();
