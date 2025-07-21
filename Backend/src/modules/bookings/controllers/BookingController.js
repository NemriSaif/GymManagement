const BookingService = require('../services/BookingService');
const logger = require('../../../config/logger');

class BookingController {
  /**
   * Create a new booking (Client only)
   */
  async createBooking(req, res, next) {
    try {
      const userId = req.user.id;
      const { course_id } = req.body;
      const booking = await BookingService.createBooking(userId, course_id);
      res.status(201).json({
        success: true,
        message: 'Booking created successfully',
        data: booking
      });
    } catch (error) {
      logger.error('Create booking error:', error);
      next(error);
    }
  }

  /**
   * Cancel a booking (Client only)
   */
  async cancelBooking(req, res, next) {
    try {
      const userId = req.user.id;
      const { booking_id } = req.params;
      const booking = await BookingService.cancelBooking(userId, booking_id);
      res.json({
        success: true,
        message: 'Booking cancelled successfully',
        data: booking
      });
    } catch (error) {
      logger.error('Cancel booking error:', error);
      next(error);
    }
  }

  /**
   * List bookings for the authenticated user
   */
  async listMyBookings(req, res, next) {
    try {
      const userId = req.user.id;
      const bookings = await BookingService.listBookingsForUser(userId);
      res.json({
        success: true,
        data: bookings
      });
    } catch (error) {
      logger.error('List bookings error:', error);
      next(error);
    }
  }
}

module.exports = new BookingController(); 