const InvitationToken = require('../../auth/models/InvitationToken');
const EmailService = require('../../../services/EmailService');
const crypto = require('crypto');

class CoachInvitationService {
  /**
   * Create an invitation for a new coach
   * @param {Object} invitationData - Coach invitation data
   * @param {string} invitationData.email - Coach's email
   * @param {string} invitationData.firstName - Coach's first name
   * @param {string} invitationData.lastName - Coach's last name
   * @param {string} [invitationData.phone] - Coach's phone number (optional)
   * @param {Array} [invitationData.specialties] - Coach's specialties (optional)
   * @param {number} adminId - ID of the admin creating the invitation
   * @returns {Promise<Object>} Created invitation token
   */
  static async createCoachInvitation(invitationData, adminId) {
    try {
      const { email, firstName, lastName, phone, specialties = [] } = invitationData;
      
      // Debug logging to check incoming data
      console.log('Debug - createCoachInvitation received data:', invitationData);
      console.log('Debug - extracted firstName:', firstName);
      console.log('Debug - extracted lastName:', lastName);
      
      // Generate secure token
      const token = crypto.randomBytes(32).toString('hex');
      
      // Create invitation token record with required data for email template
      const invitation = await InvitationToken.create({
        token,
        email,
        role: 'coach',
        invitation_data: {
          firstName,
          lastName,
          phone: phone || null,
          specialties: specialties || [],
          type: 'coach'
        },
        created_by: adminId,
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
      });
      
      console.log('Debug - created invitation with data:', invitation.invitation_data);

      // Send invitation email
      await this.sendCoachInvitationEmail(invitation);

      return {
        success: true,
        invitation: {
          id: invitation.id,
          email: invitation.email,
          token: invitation.token,
          expires_at: invitation.expires_at
        }
      };
    } catch (error) {
      console.error('Error creating coach invitation:', error);
      throw new Error(`Failed to create coach invitation: ${error.message}`);
    }
  }

  /**
   * Send coach invitation email
   * @param {Object} invitation - Invitation token record
   */
  static async sendCoachInvitationEmail(invitation) {
    try {
      const { email, token, invitation_data } = invitation;
      
      // Debug logging to check what we're receiving
      console.log('Debug - invitation object:', invitation);
      console.log('Debug - invitation_data:', invitation_data);
      
      // Parse invitation_data if it's a string
      let parsedData = invitation_data;
      if (typeof invitation_data === 'string') {
        parsedData = JSON.parse(invitation_data);
      }
      
      const { firstName, lastName, specialties } = parsedData;
      
      // Debug logging for names
      console.log('Debug - firstName:', firstName);
      console.log('Debug - lastName:', lastName);
      
      const registrationUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/coach/register?token=${token}`;
      
      const emailData = {
        to: email,
        subject: '🏋️ Welcome to the Team - Coach Registration',
        html: this.generateCoachInvitationHTML(firstName, lastName, specialties, registrationUrl),
        text: this.generateCoachInvitationText(firstName, lastName, specialties, registrationUrl)
      };

      await EmailService.sendEmail(emailData);
      
      console.log(`Coach invitation email sent to: ${email}`);
    } catch (error) {
      console.error('Error sending coach invitation email:', error);
      throw error;
    }
  }

  /**
   * Generate HTML email template for coach invitation
   */
  static generateCoachInvitationHTML(firstName, lastName, specialties, registrationUrl) {
    const specialtiesText = specialties && specialties.length > 0 
      ? `<p><strong>Your specialties:</strong> ${specialties.join(', ')}</p>`
      : '';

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
            <h1>🏋️ Welcome to Our Coaching Team!</h1>
          </div>
          <div class="content">
            <h2>Hello ${firstName} ${lastName},</h2>
            
            <p>Welcome to our gym family! We're excited to have you join our coaching team.</p>
            
            <p>You've been invited to register as a coach in our gym management system. This will allow you to:</p>
            <ul>
              <li>📅 View and manage your assigned courses</li>
              <li>👥 Access client information for your classes</li>
              <li>⏰ Update your availability schedule</li>
              <li>📊 Track your coaching progress and analytics</li>
            </ul>

            ${specialtiesText}
            
            <p>To complete your registration, please click the button below:</p>
            
            <div style="text-align: center;">
              <a href="${registrationUrl}" class="button">Complete Coach Registration</a>
            </div>
            
            <p><strong>Important:</strong> This invitation link will expire in 7 days for security reasons.</p>
            
            <p>If you have any questions, please don't hesitate to contact the gym administration.</p>
            
            <p>We look forward to working with you!</p>
            
            <p>Best regards,<br>
            The Gym Management Team</p>
          </div>
          <div class="footer">
            <p>This email was sent to ${firstName} ${lastName}</p>
            <p>If you didn't expect this email, please contact gym administration.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  /**
   * Generate text email template for coach invitation
   */
  static generateCoachInvitationText(firstName, lastName, specialties, registrationUrl) {
    const specialtiesText = specialties && specialties.length > 0 
      ? `Your specialties: ${specialties.join(', ')}\n\n`
      : '';

    return `
Welcome to Our Coaching Team!

Hello ${firstName} ${lastName},

Welcome to our gym family! We're excited to have you join our coaching team.

You've been invited to register as a coach in our gym management system. This will allow you to:
- View and manage your assigned courses
- Access client information for your classes  
- Update your availability schedule
- Track your coaching progress and analytics

${specialtiesText}To complete your registration, please visit:
${registrationUrl}

IMPORTANT: This invitation link will expire in 7 days for security reasons.

If you have any questions, please don't hesitate to contact the gym administration.

We look forward to working with you!

Best regards,
The Gym Management Team

---
This email was sent to ${firstName} ${lastName}
If you didn't expect this email, please contact gym administration.
    `;
  }

  /**
   * Validate coach invitation token
   * @param {string} token - Invitation token
   * @returns {Promise<Object>} Invitation data if valid
   */
  static async validateCoachInvitation(token) {
    try {
      const invitation = await InvitationToken.findOne({
        where: {
          token,
          role: 'coach',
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
      console.error('Error validating coach invitation:', error);
      throw error;
    }
  }

  /**
   * Mark coach invitation as used
   * @param {string} token - Invitation token
   * @param {number} userId - ID of the user who used the invitation
   */
  static async markCoachInvitationAsUsed(token, userId) {
    try {
      const invitation = await InvitationToken.findOne({
        where: {
          token,
          role: 'coach',
          is_used: false
        }
      });

      if (!invitation) {
        throw new Error('Invitation not found');
      }

      await invitation.markAsUsed(userId);
      
      console.log(`Coach invitation marked as used: ${token}`);
    } catch (error) {
      console.error('Error marking coach invitation as used:', error);
      throw error;
    }
  }
}

module.exports = CoachInvitationService;
