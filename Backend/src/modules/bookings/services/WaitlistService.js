const Waitlist = require('../models/Waitlist');
const Booking = require('../models/Booking');
const Course = require('../../courses/models/Course');
const { Sequelize } = require('sequelize');

class WaitlistService {
  /**
   * Join the waitlist for a course
   */
  async joinWaitlist(userId, courseId) {
    // Check if course exists and is full
    const course = await Course.findByPk(courseId);
    if (!course) throw new Error('Course not found');
    if (course.capacity > 0) throw new Error('Course is not full, you can book directly');

    // Prevent duplicate waitlist entries
    const existing = await Waitlist.findOne({
      where: { user_id: userId, course_id: courseId }
    });
    if (existing) throw new Error('You are already on the waitlist for this course');

    // Prevent joining waitlist if already booked
    const booking = await Booking.findOne({
      where: {
        user_id: userId,
        course_id: courseId,
        status: { [Sequelize.Op.not]: 'cancelled' }
      }
    });
    if (booking) throw new Error('You already have a booking for this course');

    // Add to waitlist
    const waitlistEntry = await Waitlist.create({
      user_id: userId,
      course_id: courseId
    });
    return waitlistEntry;
  }
}

module.exports = new WaitlistService(); 