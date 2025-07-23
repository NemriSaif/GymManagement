const { Op } = require('sequelize');
const Event = require('../models/Event');
const User = require('../../users/models/User');
const EmailService = require('../../../services/EmailService');

async function processEventScheduledPublishing() {
  const now = new Date();
  const events = await Event.findAll({ where: { published: false, publish_at: { [Op.lte]: now } } });
  if (events.length > 0) {
    const users = await User.findAll({ attributes: ['email', 'name'] });
    for (const event of events) {
      await event.update({ published: true });
      const emailPromises = users.filter(u => u.email).map(user =>
        EmailService.sendEmail({
          to: user.email,
          subject: `New Event: ${event.title}`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #f9f9f9; border-radius: 10px; overflow: hidden;">
              <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center;">
                <h1>New Event: ${event.title}</h1>
              </div>
              <div style="padding: 30px;">
                <p>Dear <strong>${user.name}</strong>,</p>
                <p>A new event has been published:</p>
                <ul>
                  <li><strong>Title:</strong> ${event.title}</li>
                  <li><strong>Date:</strong> ${new Date(event.date).toLocaleString()}</li>
                  <li><strong>Location:</strong> ${event.location}</li>
                </ul>
                <p>${event.description}</p>
                <div style="margin-top: 30px; text-align: center;">
                  <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" style="display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px;">View Event</a>
                </div>
              </div>
              <div style="background: #eee; color: #666; text-align: center; padding: 15px; font-size: 13px;">Thank you for being part of our gym community.</div>
            </div>
          `,
          text: `Dear ${user.name},\nA new event has been published: ${event.title} on ${new Date(event.date).toLocaleString()} at ${event.location}.\n${event.description}`
        })
      );
      await Promise.all(emailPromises);
    }
  }
}

module.exports = { processEventScheduledPublishing }; 