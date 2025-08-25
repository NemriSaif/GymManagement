const express = require('express');
const RecurringCourseController = require('../controllers/RecurringCourseController');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { adminOnly, anyRole } = require('../../auth/middleware/roleMiddleware');
const { body, param } = require('express-validator');
const { handleValidationErrors } = require('../../../middleware/validation');

const router = express.Router();

// Apply authentication to all routes
router.use(authMiddleware);

// ===== COURSE TEMPLATE ROUTES =====

/**
 * POST /api/courses/templates
 * Create a new course template (Admin only)
 */
router.post(
  '/templates',
  adminOnly,
  [
    body('title').notEmpty().withMessage('Title is required'),
    body('coach_id').isUUID().withMessage('Valid coach ID is required'),
    body('duration_minutes').isInt({ min: 15, max: 480 }).withMessage('Duration must be between 15 and 480 minutes'),
    body('capacity').isInt({ min: 1, max: 100 }).withMessage('Capacity must be between 1 and 100'),
    body('category').isIn([
      'fitness', 'cardio', 'strength', 'yoga', 'pilates', 'crossfit',
      'boxing', 'martial_arts', 'swimming', 'cycling', 'running',
      'dance', 'aerobics', 'stretching', 'rehabilitation', 'other'
    ]).withMessage('Invalid category'),
    body('gender').isIn(['female_only', 'mixte']).withMessage('Gender must be female_only or mixte'),
    body('start_time').matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/).withMessage('Start time must be in HH:MM:SS format'),
    body('is_recurring').isBoolean().withMessage('is_recurring must be a boolean'),
    // Conditional validation for recurring courses
    body('recurrence_pattern').if(body('is_recurring').equals(true)).isIn(['weekly', 'daily', 'custom']).withMessage('Valid recurrence pattern required for recurring courses'),
    body('recurrence_start_date').if(body('is_recurring').equals(true)).isDate().withMessage('Start date required for recurring courses'),
    body('recurrence_end_date').if(body('is_recurring').equals(true)).isDate().withMessage('End date required for recurring courses'),
    body('days_of_week').if(body('recurrence_pattern').equals('weekly')).isArray({ min: 1 }).withMessage('Days of week required for weekly recurrence')
  ],
  handleValidationErrors,
  RecurringCourseController.createTemplate
);

/**
 * GET /api/courses/templates
 * Get all course templates
 * Accessible by all authenticated users
 */
router.get(
  '/templates',
  anyRole,
  RecurringCourseController.getAllTemplates
);

/**
 * GET /api/courses/instances
 * Get upcoming course instances
 * Accessible by all authenticated users
 */
router.get(
  '/instances',
  anyRole,
  RecurringCourseController.getUpcomingInstances
);

/**
 * GET /api/courses/templates/:id
 * Get template by ID
 * Accessible by all authenticated users
 */
router.get(
  '/templates/:id',
  anyRole,
  param('id').isUUID().withMessage('Template ID must be a valid UUID'),
  handleValidationErrors,
  RecurringCourseController.getTemplateById
);

/**
 * PUT /api/courses/templates/:id
 * Update course template (Admin only)
 */
router.put(
  '/templates/:id',
  adminOnly,
  [
    param('id').isUUID().withMessage('Template ID must be a valid UUID'),
    body('title').optional().notEmpty().withMessage('Title cannot be empty'),
    body('coach_id').optional().isUUID().withMessage('Valid coach ID is required'),
    body('duration_minutes').optional().isInt({ min: 15, max: 480 }).withMessage('Duration must be between 15 and 480 minutes'),
    body('capacity').optional().isInt({ min: 1, max: 100 }).withMessage('Capacity must be between 1 and 100'),
    body('category').optional().isIn([
      'fitness', 'cardio', 'strength', 'yoga', 'pilates', 'crossfit',
      'boxing', 'martial_arts', 'swimming', 'cycling', 'running',
      'dance', 'aerobics', 'stretching', 'rehabilitation', 'other'
    ]).withMessage('Invalid category'),
    body('gender').optional().isIn(['female_only', 'mixte']).withMessage('Gender must be female_only or mixte'),
    body('start_time').optional().matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/).withMessage('Start time must be in HH:MM:SS format'),
    body('is_active').optional().isBoolean().withMessage('is_active must be a boolean')
  ],
  handleValidationErrors,
  RecurringCourseController.updateTemplate
);

/**
 * POST /api/courses/instances/:instanceId/cancel
 * Cancel a specific course instance (Admin only)
 */
router.post(
  '/instances/:instanceId/cancel',
  adminOnly,
  [
    param('instanceId').isUUID().withMessage('Instance ID must be a valid UUID'),
    body('reason').optional().notEmpty().withMessage('Cancellation reason cannot be empty')
  ],
  handleValidationErrors,
  RecurringCourseController.cancelInstance
);

module.exports = router;
