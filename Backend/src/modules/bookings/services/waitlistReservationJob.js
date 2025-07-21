const { Op } = require('sequelize');
const Waitlist = require('../models/Waitlist');
const Booking = require('../models/Booking');
const User = require('../../users/models/User');
const Course = require('../../courses/models/Course');
const EmailService = require('../../../services/EmailService');

// How long to reserve a spot for each user (ms)
const RESERVATION_WINDOW_MS = 15 * 60 * 1000;

async function processExpiredReservations() {
  const now = new Date();
  // Find all expired reservations
  const expiredReservations = await Waitlist.findAll({
    where: {
      reservation_expires_at: { [Op.lt]: now }
    },
    order: [['course_id', 'ASC'], ['reservation_expires_at', 'ASC']]
  });

  for (const expired of expiredReservations) {
    // Check if the course still has capacity
    const course = await Course.findByPk(expired.course_id);
    if (!course || course.capacity < 1) {
      // No spot available, skip
      continue;
    }
    // Find the next waitlist user (after the expired one)
    const nextWaitlist = await Waitlist.findOne({
      where: {
        course_id: expired.course_id,
        id: { [Op.ne]: expired.id },
        [Op.or]: [
          { reservation_expires_at: null },
          { reservation_expires_at: { [Op.lt]: now } }
        ]
      },
      order: [['joined_at', 'ASC']]
    });
    if (nextWaitlist) {
      // Set reservation window for next user
      const reservationExpires = new Date(now.getTime() + RESERVATION_WINDOW_MS);
      nextWaitlist.reservation_expires_at = reservationExpires;
      await nextWaitlist.save();
      // Notify user
      const user = await User.findByPk(nextWaitlist.user_id);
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
          console.error('Failed to send waitlist reservation email:', user.email, e);
        }
      }
    }
    // Clear the expired reservation
    expired.reservation_expires_at = null;
    await expired.save();
  }
}

module.exports = { processExpiredReservations }; 