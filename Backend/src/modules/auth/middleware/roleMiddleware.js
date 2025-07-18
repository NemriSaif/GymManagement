const logger = require('../../../config/logger');

/**
 * Role-based access control middleware
 * Checks if user has required role(s)
 * @param {string|Array} allowedRoles - Single role or array of allowed roles
 * @returns {Function} Express middleware function
 */
const roleMiddleware = (allowedRoles) => {
  return (req, res, next) => {
    try {
      // Check if user is authenticated
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      // Convert single role to array
      const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
      
      // Check if user has required role
      if (!roles.includes(req.user.role)) {
        logger.warn(`Access denied for user ${req.user.id} with role ${req.user.role}. Required: ${roles.join(', ')}`);
        
        return res.status(403).json({
          success: false,
          message: 'Insufficient permissions'
        });
      }

      next();
    } catch (error) {
      logger.error('Role middleware error:', error);
      
      return res.status(500).json({
        success: false,
        message: 'Internal server error'
      });
    }
  };
};

// Pre-defined role middlewares
const adminOnly = roleMiddleware('admin');
const coachOnly = roleMiddleware('coach');
const clientOnly = roleMiddleware('client');
const adminOrCoach = roleMiddleware(['admin', 'coach']);
const coachOrClient = roleMiddleware(['coach', 'client']);
const anyRole = roleMiddleware(['admin', 'coach', 'client']);

module.exports = {
  roleMiddleware,
  adminOnly,
  coachOnly,
  clientOnly,
  adminOrCoach,
  coachOrClient,
  anyRole
};
