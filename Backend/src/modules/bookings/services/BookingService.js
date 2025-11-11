const Booking = require('../models/Booking');
const Course = require('../../courses/models/Course');
const CourseInstance = require('../../courses/models/CourseInstance');
const CourseTemplate = require('../../courses/models/CourseTemplate');
const { BOOKING_STATUS } = require('../../../config/constants');
const { Sequelize } = require('sequelize');
const Client = require('../../clients/models/Client');
const Waitlist = require('../models/Waitlist');
const User = require('../../users/models/User');
const EmailService = require('../../../services/EmailService');

class BookingService {
  /**
   * Create a new booking for a user and course
   */
  async createBooking(userId, courseId) {
    return await Booking.sequelize.transaction(async (t) => {
      // Find course
      const course = await Course.findByPk(courseId, { transaction: t });
      if (!course) throw new Error('Course not found');
      if (course.capacity < 1) throw new Error('Course is full');

      // Waitlist reservation enforcement
      const now = new Date();
      const activeReservation = await Waitlist.findOne({
        where: {
          course_id: courseId,
          reservation_expires_at: { [Sequelize.Op.gt]: now }
        },
        order: [['reservation_expires_at', 'ASC']],
        transaction: t
      });
      if (activeReservation) {
        if (activeReservation.user_id !== userId) {
          throw new Error('A spot is currently reserved for another user on the waitlist. Please try again later.');
        }
        // If this user is the reserved one, clear the reservation after booking
        activeReservation.reservation_expires_at = null;
        await activeReservation.save({ transaction: t });
        // Optionally, remove from waitlist after successful booking
        await activeReservation.destroy({ transaction: t });
      }

      // Gender restriction
      if (course.gender === 'female_only') {
        const client = await Client.findByPk(userId, { transaction: t });
        if (!client || client.gender !== 'female') {
          throw new Error('This course is restricted to female clients only');
        }
      }

      // Find any booking for this user and course
      const existing = await Booking.findOne({
        where: { user_id: userId, course_id: courseId },
        transaction: t
      });

      if (existing) {
        if (existing.status !== BOOKING_STATUS.CANCELLED) {
          throw new Error('You have already booked this course');
        }
        // Reactivate cancelled booking
        existing.status = BOOKING_STATUS.CONFIRMED;
        existing.booking_date = new Date();
        await existing.save({ transaction: t });
        await course.decrement('capacity', { by: 1, transaction: t });
        return existing;
      }

      // Only create if no booking exists at all
      const booking = await Booking.create({
        user_id: userId,
        course_id: courseId,
        status: BOOKING_STATUS.CONFIRMED,
        booking_date: new Date()
      }, { transaction: t });

      await course.decrement('capacity', { by: 1, transaction: t });

      return booking;
    });
  }

  /**
   * Cancel a booking (by user)
   */
  async cancelBooking(userId, bookingId) {
    return await Booking.sequelize.transaction(async (t) => {
      // Find booking
      const booking = await Booking.findOne({
        where: { id: bookingId, user_id: userId },
        transaction: t
      });
      if (!booking) throw new Error('Booking not found');
      if (booking.status === BOOKING_STATUS.CANCELLED) throw new Error('Booking already cancelled');

      // Update status
      booking.status = BOOKING_STATUS.CANCELLED;
      await booking.save({ transaction: t });

      // Increment course capacity
      const course = await Course.findByPk(booking.course_id, { transaction: t });
      if (course) {
        await course.increment('capacity', { by: 1, transaction: t });
      }

      // Waitlist reservation logic
      // Find first waitlist user with no or expired reservation
      const now = new Date();
      const waitlistEntry = await Waitlist.findOne({
        where: {
          course_id: booking.course_id,
          [Sequelize.Op.or]: [
            { reservation_expires_at: null },
            { reservation_expires_at: { [Sequelize.Op.lt]: now } }
          ]
        },
        order: [['joined_at', 'ASC']],
        transaction: t
      });
      if (waitlistEntry) {
        // Set reservation window (15 min from now)
        const reservationExpires = new Date(now.getTime() + 15 * 60 * 1000);
        waitlistEntry.reservation_expires_at = reservationExpires;
        await waitlistEntry.save({ transaction: t });
        // Notify user
        const user = await User.findByPk(waitlistEntry.user_id, { transaction: t });
        if (user && user.email) {
          try {
            await EmailService.sendEmail({
              to: user.email,
              subject: 'A spot is available for your waitlisted course!',
              html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; border-radius: 10px; overflow: hidden;">
                  <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
                    <h1>Spot Available!</h1>
                  </div>
                  <div style="padding: 30px;">
                    <p>Dear <strong>${user.name}</strong>,</p>
                    <p>A spot has opened up for the course you are waitlisted for. You have <strong>15 minutes</strong> to book your spot before it is offered to the next person on the waitlist.</p>
                    <div style="margin-top: 30px; text-align: center;">
                      <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">Book Now</a>
                    </div>
                    <p style="margin-top: 20px; color: #888;">This reservation expires at: <strong>${reservationExpires.toLocaleString()}</strong></p>
                  </div>
                  <div style="background: #eee; color: #666; text-align: center; padding: 15px; font-size: 13px;">Thank you for being part of our gym community.</div>
                </div>
              `,
              text: `Dear ${user.name},\nA spot has opened up for the course you are waitlisted for. You have 15 minutes to book your spot before it is offered to the next person. This reservation expires at: ${reservationExpires.toLocaleString()}`
            });
          } catch (e) {
            // Log but don't fail the transaction
            console.error('Failed to send waitlist reservation email:', user.email, e);
          }
        }
      }

      return booking;
    });
  }

  /**
   * List bookings for a user
   */
  async listBookingsForUser(userId) {
    const bookings = await Booking.findAll({
      where: {
        user_id: userId,
        status: { [Sequelize.Op.not]: BOOKING_STATUS.CANCELLED }
      },
      include: [{
        model: Course,
        as: 'bookingCourse',
        include: [{
          model: User,
          as: 'coach',
          attributes: ['id', 'name', 'email']
        }]
      }],
      order: [['booking_date', 'DESC']]
    });

    // Format output to include course and coach information
    return bookings.map(b => ({
      id: b.id,
      course_id: b.course_id,
      course: {
        id: b.bookingCourse?.id,
        title: b.bookingCourse?.title,
        description: b.bookingCourse?.description,
        coach_id: b.bookingCourse?.coach_id,
        category: b.bookingCourse?.category,
        start_date: b.bookingCourse?.start_time, // Use start_time for start_date
        end_date: b.bookingCourse?.end_time,     // Use end_time for end_date
        start_time: b.bookingCourse?.start_time,
        end_time: b.bookingCourse?.end_time,
        capacity: b.bookingCourse?.capacity,
        gender: b.bookingCourse?.gender,
        banner_url: b.bookingCourse?.banner_url,
        coach: b.bookingCourse?.coach ? {
          id: b.bookingCourse.coach.id,
          name: b.bookingCourse.coach.name,
          email: b.bookingCourse.coach.email
        } : null
      },
      booking_date: b.booking_date,
      status: b.status,
      created_at: b.created_at,
      updated_at: b.updated_at
    }));
  }

  /**
   * Create a new booking for a user and course instance (recurring course)
   */
  async createInstanceBooking(userId, courseInstanceId) {
    return await Booking.sequelize.transaction(async (t) => {
      // Find course instance
      const instance = await CourseInstance.findByPk(courseInstanceId, {
        include: [{
          model: CourseTemplate,
          as: 'template'
        }],
        transaction: t
      });
      
      if (!instance) throw new Error('Course instance not found');
      if (instance.is_cancelled) throw new Error('Course instance is cancelled');
      if (instance.status === 'completed') throw new Error('Course instance is already completed');

      const template = instance.template;
      const capacity = instance.capacity_override || template.capacity;

      // Check current bookings for this instance
      const currentBookings = await Booking.count({
        where: {
          course_instance_id: courseInstanceId,
          status: 'confirmed'
        },
        transaction: t
      });

      if (currentBookings >= capacity) throw new Error('Course instance is full');

      // Gender restriction
      if (template.gender === 'female_only') {
        const client = await Client.findByPk(userId, { transaction: t });
        if (!client || client.gender !== 'female') {
          throw new Error('This course is restricted to female clients only');
        }
      }

      // Check if user already booked this instance
      const existingBooking = await Booking.findOne({
        where: {
          user_id: userId,
          course_instance_id: courseInstanceId
        },
        transaction: t
      });

      if (existingBooking) {
        if (existingBooking.status === 'confirmed') {
          throw new Error('You have already booked this course instance');
        } else if (existingBooking.status === 'cancelled') {
          // Reactivate cancelled booking
          existingBooking.status = 'confirmed';
          existingBooking.booking_date = new Date();
          await existingBooking.save({ transaction: t });
          return existingBooking;
        }
      }

      // Create new booking
      const booking = await Booking.create({
        user_id: userId,
        course_instance_id: courseInstanceId,
        status: 'confirmed'
      }, { transaction: t });

      // Load complete booking data
      return await Booking.findByPk(booking.id, {
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email']
          },
          {
            model: CourseInstance,
            as: 'courseInstance',
            include: [{
              model: CourseTemplate,
              as: 'template'
            }]
          }
        ],
        transaction: t
      });
    });
  }

  /**
   * Cancel a booking for a course instance
   */
  async cancelInstanceBooking(userId, courseInstanceId) {
    return await Booking.sequelize.transaction(async (t) => {
      const booking = await Booking.findOne({
        where: {
          user_id: userId,
          course_instance_id: courseInstanceId,
          status: 'confirmed'
        },
        transaction: t
      });

      if (!booking) {
        throw new Error('Booking not found or already cancelled');
      }

      // Update booking status
      booking.status = 'cancelled';
      await booking.save({ transaction: t });

      return booking;
    });
  }
}

module.exports = new BookingService(); 