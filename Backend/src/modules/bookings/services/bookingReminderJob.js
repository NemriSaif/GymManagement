const { Op } = require('sequelize');
const Booking = require('../models/Booking');
const Course = require('../../courses/models/Course');
const User = require('../../users/models/User');
const EmailService = require('../../../services/EmailService');

// How many minutes before course start to send reminder
const REMINDER_MINUTES = 60;
// Allow a window (in minutes) for the job to catch bookings
const WINDOW_MINUTES = 5;

async function processBookingReminders() {
  const now = new Date();
  const windowStart = new Date(now.getTime() + (REMINDER_MINUTES - WINDOW_MINUTES) * 60 * 1000);
  const windowEnd = new Date(now.getTime() + (REMINDER_MINUTES + WINDOW_MINUTES) * 60 * 1000);

  // Find all confirmed bookings for courses starting in the window, and not yet reminded
  const bookings = await Booking.findAll({
    where: {
      status: 'confirmed',
      reminder_sent: false
    },
    include: [
      { model: Course, as: 'course', where: { start_time: { [Op.between]: [windowStart, windowEnd] } } },
      { model: User, as: 'user' }
    ]
  });

  for (const booking of bookings) {
    if (!booking.user || !booking.user.email) continue;
    try {
      await EmailService.sendEmail({
        to: booking.user.email,
        subject: 'Course Reminder: Your session starts in 1 hour!',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; border-radius: 10px; overflow: hidden;">
            <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
              <h1>Course Reminder</h1>
            </div>
            <div style="padding: 30px;">
              <p>Dear <strong>${booking.user.name}</strong>,</p>
              <p>This is a reminder that your course <strong>${booking.course.title}</strong> starts at <strong>${new Date(booking.course.start_time).toLocaleString()}</strong>.</p>
              <p>We look forward to seeing you there!</p>
              <div style="margin-top: 30px; text-align: center;">
                <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">View Course</a>
              </div>
            </div>
            <div style="background: #eee; color: #666; text-align: center; padding: 15px; font-size: 13px;">Thank you for being part of our gym community.</div>
          </div>
        `,
        text: `Dear ${booking.user.name},\nThis is a reminder that your course ${booking.course.title} starts at ${new Date(booking.course.start_time).toLocaleString()}. We look forward to seeing you there!`
      });
      // Mark as reminded
      booking.reminder_sent = true;
      await booking.save();
    } catch (e) {
      console.error('Failed to send booking reminder email:', booking.user.email, e);
    }
  }
}

module.exports = { processBookingReminders }; 