const Booking = require('../models/Booking');
const Course = require('../../courses/models/Course');
const CourseInstance = require('../../courses/models/CourseInstance');
const CourseTemplate = require('../../courses/models/CourseTemplate');
const { BOOKING_STATUS } = require('../../../config/constants');
const { Sequelize } = require('sequelize');
const Client = require('../../clients/models/Client');
const Waitlist = require('../models/Waitlist');
const User = require('../../users/models/User');
const WaitlistService = require('./WaitlistService');
const httpError = require('../../../utils/httpError');

class BookingService {
  /**
   * Create a new booking for a user and course
   */
  async createBooking(userId, courseId) {
    return await Booking.sequelize.transaction(async (t) => {
      // Locked until commit, so places are counted and taken by one request at a time
      const course = await Course.findByPk(courseId, { transaction: t, lock: t.LOCK.UPDATE });
      if (!course) throw httpError(404, 'Course not found');
      if (course.capacity < 1) throw httpError(409, 'Course is full');

      const reservedForOthers = await WaitlistService.countPlacesReservedForOthers(userId, courseId, t);
      if (course.capacity <= reservedForOthers) {
        throw httpError(409, 'A spot is currently reserved for another user on the waitlist. Please try again later.');
      }

      // Gender restriction
      if (course.gender === 'female_only') {
        const client = await Client.findByPk(userId, { transaction: t });
        if (!client || client.gender !== 'female') {
          throw httpError(403, 'This course is restricted to female clients only');
        }
      }

      // A refusal below rolls this back
      await Waitlist.destroy({ where: { user_id: userId, course_id: courseId }, transaction: t });

      // Find any booking for this user and course
      const existing = await Booking.findOne({
        where: { user_id: userId, course_id: courseId },
        transaction: t
      });

      if (existing) {
        if (existing.status !== BOOKING_STATUS.CANCELLED) {
          throw httpError(409, 'You have already booked this course');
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
    const { booking, offered } = await Booking.sequelize.transaction(async (t) => {
      // Find booking
      const booking = await Booking.findOne({
        where: { id: bookingId, user_id: userId },
        transaction: t
      });
      if (!booking) throw httpError(404, 'Booking not found');

      // A course instance booking has no course
      const course = await Course.findByPk(booking.course_id, { transaction: t, lock: t.LOCK.UPDATE });
      // The status may have changed while waiting for the lock
      await booking.reload({ transaction: t });
      if (booking.status === BOOKING_STATUS.CANCELLED) throw httpError(409, 'Booking already cancelled');

      // Update status
      booking.status = BOOKING_STATUS.CANCELLED;
      await booking.save({ transaction: t });

      if (!course) return { booking, offered: [] };

      // Increment course capacity
      await course.increment('capacity', { by: 1, transaction: t });
      await course.reload({ transaction: t });
      const offered = await WaitlistService.offerFreePlaces(course, t);

      return { booking, offered };
    });

    await WaitlistService.notifyOffered(offered);
    return booking;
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
        transaction: t,
        lock: { level: t.LOCK.UPDATE, of: CourseInstance }
      });
      
      if (!instance) throw httpError(404, 'Course instance not found');
      if (instance.is_cancelled) throw httpError(409, 'Course instance is cancelled');
      if (instance.status === 'completed') throw httpError(409, 'Course instance is already completed');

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

      if (currentBookings >= capacity) throw httpError(409, 'Course instance is full');

      // Gender restriction
      if (template.gender === 'female_only') {
        const client = await Client.findByPk(userId, { transaction: t });
        if (!client || client.gender !== 'female') {
          throw httpError(403, 'This course is restricted to female clients only');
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
          throw httpError(409, 'You have already booked this course instance');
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
        throw httpError(404, 'Booking not found or already cancelled');
      }

      // Update booking status
      booking.status = 'cancelled';
      await booking.save({ transaction: t });

      return booking;
    });
  }
}

module.exports = new BookingService(); 