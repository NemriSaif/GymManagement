const express = require('express');
const EventController = require('../controllers/EventController');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { adminOnly, anyRole } = require('../../auth/middleware/roleMiddleware');
const { body, param } = require('express-validator');
const { handleValidationErrors } = require('../../../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Public: Get all events
router.get('/', anyRole, EventController.getAllEvents);

// Public: Get event by ID
router.get('/:id', anyRole, param('id').isUUID().withMessage('Event ID must be a valid UUID'), handleValidationErrors, EventController.getEventById);

// Admin: Create event
router.post(
  '/',
  adminOnly,
  body('title').notEmpty().withMessage('Title is required'),
  body('date').isISO8601().withMessage('Date is required and must be a valid date'),
  body('description').notEmpty().withMessage('Description is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('publish_at')
    .optional()
    .isISO8601().withMessage('Publish time must be a valid date')
    .custom((value) => {
      const now = new Date();
      const minTime = new Date(now.getTime() + 15 * 60 * 1000);
      if (new Date(value) < minTime) {
        throw new Error('Publish time must be at least 15 minutes in the future');
      }
      return true;
    }),
  handleValidationErrors,
  EventController.createEvent
);

// Admin: Update event
router.put(
  '/:id',
  adminOnly,
  param('id').isUUID().withMessage('Event ID must be a valid UUID'),
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('date').optional().isISO8601().withMessage('Date must be a valid date'),
  body('description').optional().notEmpty().withMessage('Description cannot be empty'),
  body('location').optional().notEmpty().withMessage('Location cannot be empty'),
  body('publish_at')
    .optional()
    .isISO8601().withMessage('Publish time must be a valid date')
    .custom((value) => {
      const now = new Date();
      const minTime = new Date(now.getTime() + 15 * 60 * 1000);
      if (new Date(value) < minTime) {
        throw new Error('Publish time must be at least 15 minutes in the future');
      }
      return true;
    }),
  handleValidationErrors,
  EventController.updateEvent
);

// Admin: Delete event
router.delete(
  '/:id',
  adminOnly,
  param('id').isUUID().withMessage('Event ID must be a valid UUID'),
  handleValidationErrors,
  EventController.deleteEvent
);

module.exports = router; 