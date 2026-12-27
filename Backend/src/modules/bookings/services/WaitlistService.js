const Waitlist = require('../models/Waitlist');
const Booking = require('../models/Booking');
const Course = require('../../courses/models/Course');
const User = require('../../users/models/User');
const EmailService = require('../../../services/EmailService');
const logger = require('../../../config/logger');
const httpError = require('../../../utils/httpError');
const { Sequelize } = require('sequelize');

// How long to reserve a spot for each user (ms)
const RESERVATION_WINDOW_MS = 15 * 60 * 1000;

class WaitlistService {
  /**
   * Join the waitlist for a course
   */
  async joinWaitlist(userId, courseId) {
    return await Waitlist.sequelize.transaction(async (t) => {
      // Check if course exists and is full
      const course = await Course.findByPk(courseId, { transaction: t, lock: t.LOCK.UPDATE });
      if (!course) throw httpError(404, 'Course not found');
      const reservedForOthers = await this.countPlacesReservedForOthers(userId, courseId, t);
      if (course.capacity > reservedForOthers) throw httpError(409, 'Course is not full, you can book directly');

      // Prevent duplicate waitlist entries
      const existing = await Waitlist.findOne({
        where: { user_id: userId, course_id: courseId },
        transaction: t
      });
      if (existing) throw httpError(409, 'You are already on the waitlist for this course');

      // Prevent joining waitlist if already booked
      const booking = await Booking.findOne({
        where: {
          user_id: userId,
          course_id: courseId,
          status: { [Sequelize.Op.not]: 'cancelled' }
        },
        transaction: t
      });
      if (booking) throw httpError(409, 'You already have a booking for this course');

      // Add to waitlist
      return await Waitlist.create({
        user_id: userId,
        course_id: courseId
      }, { transaction: t });
    });
  }

  async countPlacesReservedForOthers(userId, courseId, transaction) {
    return await Waitlist.count({
      where: {
        course_id: courseId,
        user_id: { [Sequelize.Op.ne]: userId },
        reservation_expires_at: { [Sequelize.Op.gt]: new Date() }
      },
      transaction
    });
  }

  /**
   * Offer the unreserved places to the next people. Call while holding the course lock.
   */
  async offerFreePlaces(course, transaction) {
    const now = new Date();
    // An expired reservation means that person had their turn
    await Waitlist.destroy({
      where: { course_id: course.id, reservation_expires_at: { [Sequelize.Op.lte]: now } },
      transaction
    });

    const activeReservations = await Waitlist.count({
      where: { course_id: course.id, reservation_expires_at: { [Sequelize.Op.gt]: now } },
      transaction
    });
    const unreservedPlaces = course.capacity - activeReservations;
    if (unreservedPlaces < 1) return [];

    const nextEntries = await Waitlist.findAll({
      where: { course_id: course.id, reservation_expires_at: null },
      order: [['joined_at', 'ASC']],
      limit: unreservedPlaces,
      transaction
    });

    const reservationExpires = new Date(now.getTime() + RESERVATION_WINDOW_MS);
    for (const entry of nextEntries) {
      entry.reservation_expires_at = reservationExpires;
      await entry.save({ transaction });
    }
    return nextEntries;
  }

  /**
   * Email the people who were offered a place. Call after the commit.
   */
  async notifyOffered(entries) {
    for (const entry of entries) {
      try {
        const user = await User.findByPk(entry.user_id);
        if (user && user.email) {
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
                  <p style="margin-top: 20px; color: #888;">This reservation expires at: <strong>${entry.reservation_expires_at.toLocaleString()}</strong></p>
                </div>
                <div style="background: #eee; color: #666; text-align: center; padding: 15px; font-size: 13px;">Thank you for being part of our gym community.</div>
              </div>
            `,
            text: `Dear ${user.name},\nA spot has opened up for the course you are waitlisted for. You have 15 minutes to book your spot before it is offered to the next person. This reservation expires at: ${entry.reservation_expires_at.toLocaleString()}`
          });
        }
      } catch (error) {
        // No error message: a mail error can quote the address
        logger.error('Failed to send waitlist reservation email', {
          waitlist_id: entry.id,
          user_id: entry.user_id,
          course_id: entry.course_id,
          code: error.code
        });
      }
    }
  }
}

module.exports = new WaitlistService();
