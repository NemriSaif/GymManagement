const express = require('express');
const router = express.Router();
const UserService = require('../services/UserService');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { adminOnly } = require('../../auth/middleware/roleMiddleware');
const Joi = require('joi');

// Simple validation middleware for Joi schemas
const validateRequest = (schema, source = 'body') => {
  return (req, res, next) => {
    const data = source === 'query' ? req.query : req.body;
    const { error, value } = schema.validate(data);
    
    if (error) {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        details: error.details.map(detail => ({
          field: detail.path.join('.'),
          message: detail.message
        }))
      });
    }
    
    // Replace the data with validated and transformed data
    if (source === 'query') {
      req.query = value;
    } else {
      req.body = value;
    }
    
    next();
  };
};

// Validation schemas
const getUsersSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  role: Joi.string().valid('admin', 'coach', 'client').optional(),
  search: Joi.string().optional()
});

const updateUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  role: Joi.string().valid('admin', 'coach', 'client').optional(),
  is_blocked: Joi.boolean().optional()
});

const createUserSchema = Joi.object({
  name: Joi.string().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
  role: Joi.string().valid('admin', 'coach', 'client').required()
});

const profileUpdateSchema = Joi.object({
  name: Joi.string().min(2).max(100).optional(),
  phone: Joi.string().pattern(/^\+?[\d\s-()]+$/).allow('').optional(),
  age: Joi.number().integer().min(13).max(120).optional(),
  weight: Joi.number().positive().max(1000).optional(),
  height: Joi.number().positive().max(300).optional(),
  fitness_goal: Joi.string().allow('').optional(),
  activity_level: Joi.string().allow('').optional(),
  medical_conditions: Joi.string().allow('').optional(),
  emergency_contact: Joi.string().allow('').optional(),
  emergency_phone: Joi.string().pattern(/^\+?[\d\s-()]+$/).allow('').optional(),
  avatar: Joi.string().uri().allow('').optional()
});

// Profile routes - these should come before admin routes
// Get current user profile
router.get('/profile', authMiddleware, async (req, res) => {
  try {
    const user = await UserService.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    // Remove sensitive information
    const { password, ...userProfile } = user.toJSON ? user.toJSON() : user;
    
    res.json({
      success: true,
      data: userProfile
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Update current user profile
router.put('/profile', 
  authMiddleware,
  validateRequest(profileUpdateSchema),
  async (req, res) => {
    try {
      const user = await UserService.updateUser(req.user.id, req.body);
      
      // Remove sensitive information
      const { password, ...userProfile } = user.toJSON ? user.toJSON() : user;
      
      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: userProfile
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// Get profile completion percentage
router.get('/profile/completion', authMiddleware, async (req, res) => {
  try {
    const user = await UserService.getUserById(req.user.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const userData = user.toJSON ? user.toJSON() : user;
    const requiredFields = ['name', 'email', 'phone', 'age', 'weight', 'height', 'fitness_goal', 'activity_level'];
    const completedFields = requiredFields.filter(field => userData[field] && userData[field] !== '');
    const completion = Math.round((completedFields.length / requiredFields.length) * 100);
    const missingFields = requiredFields.filter(field => !userData[field] || userData[field] === '');
    
    res.json({
      success: true,
      data: {
        completion,
        missing_fields: missingFields
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get clients for coach
router.get('/clients', authMiddleware, async (req, res) => {
  try {
    // Only coaches can access this endpoint
    if (req.user.role !== 'coach') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Only coaches can view their clients.'
      });
    }

    const CoachRequest = require('../../coaches/models/CoachRequest');
    const User = require('../models/User');

    // Get all accepted coach requests for this coach
    const coachRequests = await CoachRequest.findAll({
      where: {
        coach_id: req.user.id,
        status: 'accepted'
      },
      include: [{
        model: User,
        as: 'client',
        attributes: ['id', 'name', 'email']
      }]
    });

    // Extract client information
    const clients = coachRequests.map(request => ({
      id: request.client.id,
      name: request.client.name,
      email: request.client.email
    }));

    res.json({
      success: true,
      data: clients
    });
  } catch (error) {
    console.error('Error fetching clients:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
});

// Get all users (Admin only)
router.get('/', 
  authMiddleware,
  adminOnly,
  validateRequest(getUsersSchema, 'query'),
  async (req, res) => {
    try {
      const result = await UserService.getUsers(req.query);
      res.json({
        success: true,
        data: result.users,
        pagination: result.pagination
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// Get user by ID (Admin only)
router.get('/:id',
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const user = await UserService.getUserById(req.params.id);
      res.json({
        success: true,
        data: user
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// Create user (Admin only)
router.post('/',
  authMiddleware,
  adminOnly,
  validateRequest(createUserSchema),
  async (req, res) => {
    try {
      const user = await UserService.createUser(req.body);
      res.status(201).json({
        success: true,
        message: 'User created successfully',
        data: user
      });
    } catch (error) {
      if (error.message === 'Email already exists') {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// Update user (Admin only)
router.put('/:id',
  authMiddleware,
  adminOnly,
  validateRequest(updateUserSchema),
  async (req, res) => {
    try {
      const user = await UserService.updateUser(req.params.id, req.body);
      res.json({
        success: true,
        message: 'User updated successfully',
        data: user
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      if (error.message === 'Email already exists') {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// Delete user (Admin only)
router.delete('/:id',
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      await UserService.deleteUser(req.params.id);
      res.json({
        success: true,
        message: 'User deleted successfully'
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// Block user (Admin only)
router.patch('/:id/block',
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const user = await UserService.toggleUserBlock(req.params.id, true);
      res.json({
        success: true,
        message: 'User blocked successfully',
        data: user
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// Unblock user (Admin only)
router.patch('/:id/unblock',
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const user = await UserService.toggleUserBlock(req.params.id, false);
      res.json({
        success: true,
        message: 'User unblocked successfully',
        data: user
      });
    } catch (error) {
      if (error.message === 'User not found') {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// Get users by role (Admin only)
router.get('/role/:role',
  authMiddleware,
  adminOnly,
  async (req, res) => {
    try {
      const users = await UserService.getUsersByRole(req.params.role);
      res.json({
        success: true,
        data: users
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: error.message
      });
    }
  }
);

// Health check
router.get('/health', (req, res) => {
  res.json({ 
    module: 'users',
    status: 'OK',
    message: 'Users module is active',
    endpoints: [
      'GET /users/profile - Get current user profile',
      'PUT /users/profile - Update current user profile',
      'GET /users/profile/completion - Get profile completion percentage',
      'GET /users - Get all users (Admin)',
      'GET /users/:id - Get user by ID (Admin)',
      'POST /users - Create user (Admin)',
      'PUT /users/:id - Update user (Admin)',
      'DELETE /users/:id - Delete user (Admin)',
      'PATCH /users/:id/block - Block user (Admin)',
      'PATCH /users/:id/unblock - Unblock user (Admin)',
      'GET /users/role/:role - Get users by role (Admin)'
    ]
  });
});

module.exports = router;
