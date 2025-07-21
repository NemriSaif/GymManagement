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