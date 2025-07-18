const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../../config/constants');
const User = require('../../modules/users/models/User');
const logger = require('../../config/logger');

/**
 * Socket.IO authentication middleware
 * Verifies JWT token and adds user to socket object
 */
const socketAuthMiddleware = async (socket, next) => {
  try {
    // Get token from handshake auth or query
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    
    if (!token) {
      logger.warn('Socket connection denied: No token provided', {
        socketId: socket.id,
        ip: socket.handshake.address
      });
      return next(new Error('Authentication required'));
    }

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);
    
    // Get user from database
    const user = await User.findByPk(decoded.id);
    
    if (!user) {
      logger.warn('Socket connection denied: User not found', {
        socketId: socket.id,
        userId: decoded.id
      });
      return next(new Error('User not found'));
    }

    // Check if user is blocked
    if (user.is_blocked) {
      logger.warn('Socket connection denied: User blocked', {
        socketId: socket.id,
        userId: user.id
      });
      return next(new Error('Account is blocked'));
    }

    // Add user to socket object
    socket.user = user.toJSON();
    
    logger.info('Socket authenticated successfully', {
      socketId: socket.id,
      userId: user.id,
      userRole: user.role,
      userName: user.name
    });
    
    next();
  } catch (error) {
    logger.error('Socket authentication error:', {
      error: error.message,
      socketId: socket.id
    });
    
    if (error.name === 'JsonWebTokenError') {
      return next(new Error('Invalid token'));
    }
    
    if (error.name === 'TokenExpiredError') {
      return next(new Error('Token expired'));
    }
    
    return next(new Error('Authentication failed'));
  }
};

module.exports = socketAuthMiddleware;
