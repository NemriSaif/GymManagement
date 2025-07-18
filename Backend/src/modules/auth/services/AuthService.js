const jwt = require('jsonwebtoken');
const { JWT_SECRET, JWT_EXPIRES_IN } = require('../../../config/constants');
const User = require('../../users/models/User');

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
