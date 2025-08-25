const User = require('../models/User');
const { Op } = require('sequelize');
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
    const transaction = await User.sequelize.transaction();
    
    try {
      const user = await User.findByPk(userId, { transaction });
      
      if (!user) {
        await transaction.rollback();
        throw new Error('User not found');
      }

      // Clean up related data before deleting the user
      await this.cleanupUserData(userId, transaction);
      
      // Finally delete the user
      await user.destroy({ transaction });
      
      await transaction.commit();

      logger.info(`User deleted: ${user.email}`, {
        userId: user.id
      });

      return true;
    } catch (error) {
      await transaction.rollback();
      logger.error('Error deleting user:', error);
      throw error;
    }
  }

  /**
   * Clean up user related data before deletion
   * @param {string} userId - User ID
   * @param {Object} transaction - Database transaction
   */
  async cleanupUserData(userId, transaction) {
    const sequelize = User.sequelize;
    
    const cleanupOperations = [
      {
        name: 'messages',
        query: `DELETE FROM messages WHERE sender_id = :userId OR receiver_id = :userId`
      },
      {
        name: 'conversations', 
        query: `DELETE FROM conversations WHERE user1_id = :userId OR user2_id = :userId`
      },
      {
        name: 'invitation tokens (created by user)',
        query: `DELETE FROM invitation_tokens WHERE created_by = :userId`
      },
      {
        name: 'invitation tokens (used by user)',
        query: `UPDATE invitation_tokens SET used_by = NULL WHERE used_by = :userId`
      },
      {
        name: 'client profile',
        query: `DELETE FROM clients WHERE id = :userId`
      },
      {
        name: 'coach profile', 
        query: `DELETE FROM coaches WHERE id = :userId`
      },
      {
        name: 'bookings',
        query: `DELETE FROM bookings WHERE user_id = :userId`
      }
    ];

    // Execute each cleanup operation independently
    // Don't let individual failures abort the transaction
    for (const operation of cleanupOperations) {
      try {
        await sequelize.query(operation.query, {
          replacements: { userId },
          transaction,
          type: sequelize.QueryTypes.DELETE
        });
        logger.info(`Successfully cleaned up ${operation.name} for user ${userId}`);
      } catch (error) {
        // Log but continue - don't fail the whole operation
        logger.warn(`Could not delete ${operation.name}:`, error.message);
      }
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
        where: { 
          role,
          [Op.or]: [
            { is_blocked: false },
            { is_blocked: null }
          ]
        },
        attributes: { exclude: ['password'] },
        order: [['name', 'ASC']]
      });

      return users;
    } catch (error) {
      // If is_blocked column doesn't exist, try without it
      const users = await User.findAll({
        where: { role },
        attributes: { exclude: ['password'] },
        order: [['name', 'ASC']]
      });
      return users;
    }
  }
}

module.exports = new UserService();
