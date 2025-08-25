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
  // Pre-processor: map event_date/event_time → date; clear publish_at when publishing now
  (req, _res, next) => {
    if (!req.body.date && req.body.event_date) {
      const time = req.body.event_time ? `${req.body.event_time}:00` : '00:00:00';
      const local = new Date(`${req.body.event_date}T${time}`);
      req.body.date = local.toISOString();
    }
    if (req.body.published === true) {
      req.body.publish_at = null;
    }
    next();
  },
  body('title').notEmpty().withMessage('Title is required'),
  body('date').custom((value, { req }) => {
    if (value) {
      if (isNaN(Date.parse(value))) throw new Error('Date is required and must be a valid date');
      return true;
    }
    if (req.body.event_date) {
      if (isNaN(Date.parse(req.body.event_date))) throw new Error('Date is required and must be a valid date');
      return true;
    }
    throw new Error('Date is required and must be a valid date');
  }),
  body('description').notEmpty().withMessage('Description is required'),
  body('location').notEmpty().withMessage('Location is required'),
  body('publish_at')
    .optional({ nullable: true })
    .custom((value, { req }) => {
      if (value == null || value === '') return true;
      // Only enforce when scheduling (not publishing immediately)
      if (req.body.published === true) return true;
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
  // Pre-processor: map event_date/event_time → date; clear publish_at when publishing now
  (req, _res, next) => {
    if (!req.body.date && req.body.event_date) {
      const time = req.body.event_time ? `${req.body.event_time}:00` : '00:00:00';
      const local = new Date(`${req.body.event_date}T${time}`);
      req.body.date = local.toISOString();
    }
    if (req.body.published === true) {
      req.body.publish_at = null;
    }
    next();
  },
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('date').optional().custom((value) => {
    if (value == null) return true;
    if (isNaN(Date.parse(value))) throw new Error('Date must be a valid date');
    return true;
  }),
  body('description').optional().notEmpty().withMessage('Description cannot be empty'),
  body('location').optional().notEmpty().withMessage('Location cannot be empty'),
  body('publish_at')
    .optional({ nullable: true })
    .custom((value, { req }) => {
      if (value == null || value === '') return true;
      if (req.body.published === true) return true;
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