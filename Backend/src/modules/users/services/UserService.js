const User = require('../models/User');
const logger = require('../../../config/logger');
const { USER_ROLES } = require('../../../config/constants');

class UserService {
  /**
   * Create a new user (Admin only)
   * @param {Object} userData - User data
   * @returns {Object} Created user
   */
  async createUser(userData) {
    try {
      const user = await User.create({
        ...userData,
        email: userData.email.toLowerCase()
      });

      logger.info(`User created: ${user.email}`, {
        userId: user.id,
        role: user.role
      });

      return user.toJSON();
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        throw new Error('Email already exists');
      }
      throw error;
    }
  }

  /**
   * Get user by ID
   * @param {string} userId - User ID
   * @returns {Object} User data
   */
  async getUserById(userId) {
    try {
      const user = await User.findByPk(userId);
      
      if (!user) {
        throw new Error('User not found');
      }

      return user.toJSON();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get all users with pagination
   * @param {Object} options - Query options
   * @returns {Object} Users list with pagination
   */
  async getUsers({ page = 1, limit = 10, role = null, search = null }) {
    try {
      const offset = (page - 1) * limit;
      const whereClause = {};

      if (role) {
        whereClause.role = role;
      }

      if (search) {
        whereClause[Op.or] = [
          { name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const { count, rows } = await User.findAndCountAll({
        where: whereClause,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [['created_at', 'DESC']],
        attributes: { exclude: ['password'] }
      });

      return {
        users: rows,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: count,
          totalPages: Math.ceil(count / limit)
        }
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update user
   * @param {string} userId - User ID
   * @param {Object} updateData - Data to update
   * @returns {Object} Updated user
   */
  async updateUser(userId, updateData) {
    try {
      const user = await User.findByPk(userId);
      
      if (!user) {
        throw new Error('User not found');
      }

      if (updateData.email) {
        updateData.email = updateData.email.toLowerCase();
      }

      await user.update(updateData);

      logger.info(`User updated: ${user.email}`, {
        userId: user.id,
        updatedFields: Object.keys(updateData)
      });

      return user.toJSON();
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        throw new Error('Email already exists');
      }
      throw error;
    }
  }

  /**
   * Delete user
   * @param {string} userId - User ID
   * @returns {boolean} Success status
   */
  async deleteUser(userId) {
    try {
      const user = await User.findByPk(userId);
      
      if (!user) {
        throw new Error('User not found');
      }

      await user.destroy();

      logger.info(`User deleted: ${user.email}`, {
        userId: user.id
      });

      return true;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Block/Unblock user
   * @param {string} userId - User ID
   * @param {boolean} isBlocked - Block status
   * @returns {Object} Updated user
   */
  async toggleUserBlock(userId, isBlocked) {
    try {
      const user = await User.findByPk(userId);
      
      if (!user) {
        throw new Error('User not found');
      }

      await user.update({ is_blocked: isBlocked });

      logger.info(`User ${isBlocked ? 'blocked' : 'unblocked'}: ${user.email}`, {
        userId: user.id
      });

      return user.toJSON();
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get users by role
   * @param {string} role - User role
   * @returns {Array} Users with specified role
   */
  async getUsersByRole(role) {
    try {
      const users = await User.findAll({
        where: { role, is_blocked: false },
        attributes: { exclude: ['password'] },
        order: [['name', 'ASC']]
      });

      return users;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = new UserService();
