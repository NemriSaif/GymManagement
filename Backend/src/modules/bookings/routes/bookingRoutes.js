const express = require('express');
const BookingController = require('../controllers/BookingController');
const WaitlistController = require('../controllers/WaitlistController');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { clientOnly } = require('../../auth/middleware/roleMiddleware');
const { body, param } = require('express-validator');
const { handleValidationErrors } = require('../../../middleware/validation');

const router = express.Router();

// All booking routes require authentication and client role
router.use(authMiddleware, clientOnly);

// Create a booking
router.post(
  '/:course_id',
  param('course_id').isUUID().withMessage('Course ID must be a valid UUID'),
  handleValidationErrors,
  (req, res, next) => {
    // Move course_id from params to body for controller compatibility
    req.body.course_id = req.params.course_id;
    BookingController.createBooking(req, res, next);
  }
);

// Cancel a booking
router.post(
  '/:booking_id/cancel',
  param('booking_id').isUUID().withMessage('Booking ID must be a valid UUID'),
  handleValidationErrors,
  BookingController.cancelBooking
);

// Book a course instance (recurring course)
router.post(
  '/instance/:course_instance_id',
  param('course_instance_id').isUUID().withMessage('Course instance ID must be a valid UUID'),
  handleValidationErrors,
  (req, res, next) => {
    req.body.course_instance_id = req.params.course_instance_id;
    BookingController.createInstanceBooking(req, res, next);
  }
);

// Cancel a course instance booking
router.post(
  '/instance/:course_instance_id/cancel',
  param('course_instance_id').isUUID().withMessage('Course instance ID must be a valid UUID'),
  handleValidationErrors,
  (req, res, next) => {
    req.body.course_instance_id = req.params.course_instance_id;
    BookingController.cancelInstanceBooking(req, res, next);
  }
);

// List my bookings
router.get(
  '/my',
  BookingController.listMyBookings
);

// Join waitlist for a course
router.post(
  '/waitlist/:course_id',
  param('course_id').isUUID().withMessage('Course ID must be a valid UUID'),
  handleValidationErrors,
  (req, res, next) => {
    req.body.course_id = req.params.course_id;
    WaitlistController.joinWaitlist(req, res, next);
  }
);

module.exports = router; 