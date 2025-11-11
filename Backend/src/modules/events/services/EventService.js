const Event = require('../models/Event');
const logger = require('../../../config/logger');
const User = require('../../users/models/User');
const EmailService = require('../../../services/EmailService');

class EventService {
  async createEvent(data, adminId) {
    const now = new Date();
    const publishAt = data.publish_at ? new Date(data.publish_at) : now;
    const published = publishAt <= now;
    const event = await Event.create({ ...data, created_by: adminId, publish_at: publishAt, published });
    logger.info(`Event created by admin ${adminId}: ${event.id}`);
    // Notify all users only if published immediately
    if (published) {
      const users = await User.findAll({ attributes: ['email', 'name'] });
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
                <p>A new event has been added:</p>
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
          text: `Dear ${user.name},\nA new event has been added: ${event.title} on ${new Date(event.date).toLocaleString()} at ${event.location}.\n${event.description}`
        })
      );
      await Promise.all(emailPromises);
    }
    return event;
  }

  async getAllEvents() {
    return await Event.findAll({ 
      where: { published: true },
      order: [['date', 'ASC']] 
    });
  }

  async getEventById(id) {
    const event = await Event.findByPk(id);
    if (!event) throw new Error('Event not found');
    return event;
  }

  async updateEvent(id, data, adminId) {
    const event = await Event.findByPk(id);
    if (!event) throw new Error('Event not found');
    let publishAt = event.publish_at;
    if (data.publish_at) publishAt = new Date(data.publish_at);
    const now = new Date();
    const published = publishAt <= now;
    await event.update({ ...data, publish_at: publishAt, published });
    logger.info(`Event updated by admin ${adminId}: ${event.id}`);
    return event;
  }

  async deleteEvent(id, adminId) {
    const event = await Event.findByPk(id);
    if (!event) throw new Error('Event not found');
    await event.destroy();
    logger.info(`Event deleted by admin ${adminId}: ${id}`);
    return true;
  }
}

module.exports = new EventService(); 