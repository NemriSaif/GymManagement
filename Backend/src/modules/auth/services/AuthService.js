const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../../../config/constants');
const User = require('../../users/models/User');
const Client = require('../../clients/models/Client');
const Coach = require('../../coaches/models/Coach');
const ClientInvitationService = require('../../clients/services/ClientInvitationService');
const CoachInvitationService = require('../../coaches/services/CoachInvitationService');
const EmailService = require('../../../services/EmailService');
const logger = require('../../../config/logger');

class AuthService {
  /**
   * Generate JWT token for user
   * @param {Object} user - User object
   * @returns {string} JWT token
   */
  generateToken(user) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name
    };

    return jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN
    });
  }

  /**
   * Verify JWT token
   * @param {string} token - JWT token
   * @returns {Object} Decoded token payload
   */
  verifyToken(token) {
    try {
      return jwt.verify(token, JWT_SECRET);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Login user with email and password
   * @param {string} email - User email
   * @param {string} password - User password
   * @returns {Object} User data and token
   */
  async login(email, password) {
    try {
      // Find user by email
      const user = await User.findOne({ 
        where: { email: email.toLowerCase() }
      });

      if (!user) {
        throw new Error('Invalid credentials');
      }

      // Check if user is blocked
      if (user.is_blocked) {
        throw new Error('Account is blocked. Please contact administrator.');
      }

      // Validate password
      const isValidPassword = await user.validatePassword(password);
      if (!isValidPassword) {
        throw new Error('Invalid credentials');
      }

      // Update last connection
      await user.update({ 
        last_connexion: new Date() 
      });

      // Generate token
      const token = this.generateToken(user);

      return {
        user: user.toJSON(),
        token,
        expires_in: JWT_EXPIRES_IN
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Register new client from invitation token
   * @param {string} token - Invitation token
   * @param {Object} userData - User registration data
   * @returns {Object} User data and JWT token
   */
  async registerFromInvitation(token, userData) {
    try {
      // Validate invitation token
      const invitation = await ClientInvitationService.validateInvitation(token);

      // Use email from invitation token
      const email = invitation.email;

      // Check if user already exists (double check)
      const existingUser = await User.findOne({
        where: { email: email.toLowerCase() }
      });

      if (existingUser) {
        throw new Error('User already exists with this email');
      }

      // Create User record
      const user = await User.create({
        name: userData.name,
        email: email.toLowerCase(),
        password: userData.password,
        role: 'client' // Force client role for invited users
      });

      // Create Client profile
      const clientProfile = await Client.create({
        id: user.id, // Same ID as User (inheritance)
        phone_number: userData.phone_number,
        gender: userData.gender,
        birth_date: userData.birth_date,
        cin_number: userData.cin_number
      });

      // Mark invitation as used
      await ClientInvitationService.markInvitationAsUsed(token, user.id);

      // Generate JWT token
      const authToken = this.generateToken(user);

      logger.info(`Client registered from invitation: ${user.email}`, {
        userId: user.id,
        invitationToken: token.substring(0, 8) + '...'
      });

      return {
        user: user.toJSON(),
        clientProfile: clientProfile.toJSON(),
        token: authToken,
        expires_in: JWT_EXPIRES_IN
      };

    } catch (error) {
      logger.error('Registration from invitation failed:', error);
      throw error;
    }
  }

  /**
   * Register new coach from invitation token
   * @param {string} token - Coach invitation token
   * @param {Object} userData - Coach registration data
   * @returns {Object} User data and JWT token
   */
  async registerCoachFromInvitation(token, userData) {
    try {
      // Validate coach invitation token
      const invitation = await CoachInvitationService.validateCoachInvitation(token);

      // Use email from invitation token
      const email = invitation.email;

      // Check if user already exists (double check)
      const existingUser = await User.findOne({
        where: { email: email.toLowerCase() }
      });

      if (existingUser) {
        throw new Error('User already exists with this email');
      }

      // Create User record with coach role
      const user = await User.create({
        name: userData.name,
        email: email.toLowerCase(),
        password: userData.password,
        role: 'coach' // Force coach role for invited coaches
      });

      // Create Coach profile with invitation data and user input
      const coachProfile = await Coach.create({
        id: user.id, // Same ID as User (inheritance pattern)
        phone_number: userData.phone_number,
        gender: userData.gender,
        birth_date: userData.birth_date,
        cin_number: userData.cin_number,
        is_blocked: false
      });

      // Mark invitation as used
      await CoachInvitationService.markCoachInvitationAsUsed(token, user.id);

      // Generate JWT token
      const authToken = this.generateToken(user);

      logger.info(`Coach registered from invitation: ${user.email}`, {
        userId: user.id,
        invitationToken: token.substring(0, 8) + '...'
      });

      return {
        user: user.toJSON(),
        coachProfile: coachProfile.toJSON(),
        token: authToken,
        expires_in: JWT_EXPIRES_IN
      };

    } catch (error) {
      logger.error('Coach registration from invitation failed:', error);
      throw error;
    }
  }

  /**
   * Get user profile from token
   * @param {string} token - JWT token
   * @returns {Object} User profile
   */
  async getProfile(token) {
    try {
      const decoded = this.verifyToken(token);
      
      const user = await User.findByPk(decoded.id);
      if (!user) {
        throw new Error('User not found');
      }

      if (user.is_blocked) {
        throw new Error('Account is blocked');
      }

      return user.toJSON();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Refresh JWT token
   * @param {string} token - Current JWT token
   * @returns {Object} New token
   */
  async refreshToken(token) {
    try {
      const decoded = this.verifyToken(token);
      
      const user = await User.findByPk(decoded.id);
      if (!user || user.is_blocked) {
        throw new Error('User not found or blocked');
      }

      const newToken = this.generateToken(user);
      
      return {
        token: newToken,
        expires_in: JWT_EXPIRES_IN
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Send password reset code to user's email
   * @param {string} email - User email
   * @returns {Object} Success message
   */
  async sendPasswordResetCode(email) {
    try {
      // Find user by email
      const user = await User.findOne({ where: { email } });
      
      if (!user) {
        // Don't reveal if user exists for security
        return { message: 'If an account with that email exists, you will receive a reset code.' };
      }

      // Generate 6-digit random code
      const resetCode = Math.floor(100000 + Math.random() * 900000).toString();
      const resetCodeExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      // Save reset code to user
      await user.update({
        resetCode,
        resetCodeExpires
      });

      // Send email with reset code
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Request</h2>
          <p>You have requested to reset your password. Use the following code to verify your identity:</p>
          <div style="background-color: #f8f9fa; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px;">
            <h1 style="color: #007bff; font-size: 36px; margin: 0; letter-spacing: 5px;">${resetCode}</h1>
          </div>
          <p><strong>This code will expire in 10 minutes.</strong></p>
          <p>If you didn't request this password reset, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
          <p style="color: #666; font-size: 12px;">This is an automated message, please do not reply.</p>
        </div>
      `;

      await EmailService.sendEmail({
        to: email,
        subject: 'Password Reset Code - Gym Management',
        html: emailHtml
      });

      logger.info(`Password reset code sent to: ${email}`);

      return { message: 'Reset code sent successfully' };
    } catch (error) {
      logger.error('Send password reset code error:', error);
      throw error;
    }
  }

  /**
   * Verify password reset code
   * @param {string} email - User email
   * @param {string} code - Reset code
   * @returns {Object} Verification result
   */
  async verifyResetCode(email, code) {
    try {
      const user = await User.findOne({ where: { email } });
      
      if (!user) {
        throw new Error('Invalid email or code');
      }

      if (!user.resetCode || !user.resetCodeExpires) {
        throw new Error('No reset code found. Please request a new one.');
      }

      if (user.resetCode !== code) {
        throw new Error('Invalid reset code');
      }

      if (new Date() > user.resetCodeExpires) {
        throw new Error('Reset code has expired. Please request a new one.');
      }

      return { message: 'Code verified successfully' };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Reset user password with verified code
   * @param {string} email - User email
   * @param {string} code - Reset code
   * @param {string} newPassword - New password
   * @returns {Object} Success message
   */
  async resetPassword(email, code, newPassword) {
    try {
      const user = await User.findOne({ where: { email } });
      
      if (!user) {
        throw new Error('Invalid email or code');
      }

      if (!user.resetCode || !user.resetCodeExpires) {
        throw new Error('No reset code found. Please request a new one.');
      }

      if (user.resetCode !== code) {
        throw new Error('Invalid reset code');
      }

      if (new Date() > user.resetCodeExpires) {
        throw new Error('Reset code has expired. Please request a new one.');
      }

      // Update password and clear reset code
      await user.update({
        password: newPassword, // Will be hashed by the model
        resetCode: null,
        resetCodeExpires: null
      });

      logger.info(`Password reset successfully for user: ${email}`);

      return { message: 'Password reset successfully' };
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new AuthService();
