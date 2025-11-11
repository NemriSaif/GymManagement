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
        message: 'Bookings retrieved successfully',
        data: {
          bookings: bookings
        }
      });
    } catch (error) {
      logger.error('List bookings error:', error);
      next(error);
    }
  }

  /**
   * Create a booking for a course instance (Recurring course)
   */
  async createInstanceBooking(req, res, next) {
    try {
      const userId = req.user.id;
      const { course_instance_id } = req.body;

      const booking = await BookingService.createInstanceBooking(userId, course_instance_id);
      
      res.status(201).json({
        success: true,
        message: 'Course instance booked successfully',
        data: booking
      });
    } catch (error) {
      logger.error('Create instance booking error:', error);
      
      if (error.message.includes('not found') || 
          error.message.includes('full') || 
          error.message.includes('already booked') ||
          error.message.includes('cancelled') ||
          error.message.includes('completed') ||
          error.message.includes('restricted')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      
      next(error);
    }
  }

  /**
   * Cancel a booking for a course instance
   */
  async cancelInstanceBooking(req, res, next) {
    try {
      const userId = req.user.id;
      const { course_instance_id } = req.body;

      const booking = await BookingService.cancelInstanceBooking(userId, course_instance_id);
      
      res.json({
        success: true,
        message: 'Course instance booking cancelled successfully',
        data: booking
      });
    } catch (error) {
      logger.error('Cancel instance booking error:', error);
      
      if (error.message.includes('not found') || error.message.includes('cancelled')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }
      
      next(error);
    }
  }
}

module.exports = new BookingController(); 