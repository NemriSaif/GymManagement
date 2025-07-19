const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../../../config/constants');
const User = require('../../users/models/User');
const Client = require('../../clients/models/Client');
const Coach = require('../../coaches/models/Coach');
const ClientInvitationService = require('../../clients/services/ClientInvitationService');
const CoachInvitationService = require('../../coaches/services/CoachInvitationService');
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
}

module.exports = new AuthService();
