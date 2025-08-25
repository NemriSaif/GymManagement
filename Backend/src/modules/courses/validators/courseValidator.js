const { body, query, param } = require('express-validator');

/**
 * Validation rules for creating a course
 */
const createCourseValidation = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),

  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('coach_id')
    .notEmpty()
    .withMessage('Coach ID is required')
    .isUUID()
    .withMessage('Coach ID must be a valid UUID'),

  body('start_time')
    .notEmpty()
    .withMessage('Start time is required')
    .isISO8601()
    .withMessage('Start time must be a valid date'),

  body('end_time')
    .notEmpty()
    .withMessage('End time is required')
    .isISO8601()
    .withMessage('End time must be a valid date'),

  body('capacity')
    .notEmpty()
    .withMessage('Capacity is required')
    .isInt({ min: 1, max: 100 })
    .withMessage('Capacity must be between 1 and 100'),

  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .isIn(['fitness', 'cardio', 'yoga', 'strength', 'pilates', 'swimming', 'dance', 'martial_arts', 'crossfit', 'cycling'])
    .withMessage('Category must be one of: fitness, cardio, yoga, strength, pilates, swimming, dance, martial_arts, crossfit, cycling'),

  body('gender')
    .notEmpty()
    .withMessage('Gender is required')
    .isIn(['female_only', 'mixte'])
    .withMessage('Gender must be female_only or mixte'),

  body('banner_url')
    .optional()
    .custom((value) => {
      if (value && value.trim() !== '') {
        // Only validate as URL if not empty
        const urlRegex = /^https?:\/\/.+/;
        if (!urlRegex.test(value)) {
          throw new Error('Banner URL must be a valid URL');
        }
      }
      return true;
    }),

  body('dates')
    .optional()
    .isArray()
    .withMessage('Dates must be an array')
];

/**
 * Validation rules for updating a course
 */
const updateCourseValidation = [
  param('id')
    .isUUID()
    .withMessage('Course ID must be a valid UUID'),

  body('title')
    .optional()
    .isLength({ min: 3, max: 100 })
    .withMessage('Title must be between 3 and 100 characters'),

  body('description')
    .optional()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('coach_id')
    .optional()
    .isUUID()
    .withMessage('Coach ID must be a valid UUID'),

  body('start_time')
    .optional()
    .isISO8601()
    .withMessage('Start time must be a valid date'),

  body('end_time')
    .optional()
    .isISO8601()
    .withMessage('End time must be a valid date'),

  body('capacity')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Capacity must be between 1 and 100'),

  body('category')
    .optional()
    .isIn(['fitness', 'cardio', 'yoga', 'strength', 'pilates', 'swimming', 'dance', 'martial_arts', 'crossfit', 'cycling'])
    .withMessage('Category must be one of: fitness, cardio, yoga, strength, pilates, swimming, dance, martial_arts, crossfit, cycling'),

  body('gender')
    .optional()
    .isIn(['female_only', 'mixte'])
    .withMessage('Gender must be female_only or mixte'),

  body('banner_url')
    .optional()
    .custom((value) => {
      if (value && value.trim() !== '') {
        // Only validate as URL if not empty
        const urlRegex = /^https?:\/\/.+/;
        if (!urlRegex.test(value)) {
          throw new Error('Banner URL must be a valid URL');
        }
      }
      return true;
    }),

  body('dates')
    .optional()
    .isArray()
    .withMessage('Dates must be an array')
];

/**
 * Validation rules for course ID parameter
 */
const courseIdValidation = [
  param('id')
    .isUUID()
    .withMessage('Course ID must be a valid UUID')
];

/**
 * Validation rules for coach ID parameter
 */
const coachIdValidation = [
  param('coachId')
    .isUUID()
    .withMessage('Coach ID must be a valid UUID')
];

/**
 * Validation rules for query parameters
 */
const courseQueryValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('category')
    .optional()
    .isIn(['fitness', 'cardio', 'yoga', 'strength', 'pilates', 'swimming', 'dance', 'martial_arts', 'crossfit', 'cycling'])
    .withMessage('Category must be one of: fitness, cardio, yoga, strength, pilates, swimming, dance, martial_arts, crossfit, cycling'),

  query('coach_id')
    .optional()
    .isUUID()
    .withMessage('Coach ID must be a valid UUID'),

  query('gender')
    .optional()
    .isIn(['female_only', 'mixte'])
    .withMessage('Gender must be female_only or mixte'),

  query('search')
    .optional()
    .isLength({ min: 1, max: 50 })
    .withMessage('Search term must be between 1 and 50 characters'),

  query('start_date')
    .optional()
    .isISO8601()
    .withMessage('Start date must be a valid date'),

  query('end_date')
    .optional()
    .isISO8601()
    .withMessage('End date must be a valid date'),

  query('upcoming_only')
    .optional()
    .isBoolean()
    .withMessage('Upcoming only must be a boolean')
];

module.exports = {
  createCourseValidation,
  updateCourseValidation,
  courseIdValidation,
  coachIdValidation,
  courseQueryValidation
};
