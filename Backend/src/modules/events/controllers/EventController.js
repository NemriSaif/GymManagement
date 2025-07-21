const EventService = require('../services/EventService');
const logger = require('../../../config/logger');

class EventController {
  async createEvent(req, res, next) {
    try {
      const adminId = req.user.id;
      const event = await EventService.createEvent(req.body, adminId);
      res.status(201).json({ success: true, data: event });
    } catch (error) {
      logger.error('Create event error:', error);
      next(error);
    }
  }

  async getAllEvents(req, res, next) {
    try {
      const events = await EventService.getAllEvents();
      res.json({ success: true, data: events });
    } catch (error) {
      logger.error('Get all events error:', error);
      next(error);
    }
  }

  async getEventById(req, res, next) {
    try {
      const event = await EventService.getEventById(req.params.id);
      res.json({ success: true, data: event });
    } catch (error) {
      logger.error('Get event by ID error:', error);
      next(error);
    }
  }

  async updateEvent(req, res, next) {
    try {
      const adminId = req.user.id;
      const event = await EventService.updateEvent(req.params.id, req.body, adminId);
      res.json({ success: true, data: event });
    } catch (error) {
      logger.error('Update event error:', error);
      next(error);
    }
  }

  async deleteEvent(req, res, next) {
    try {
      const adminId = req.user.id;
      await EventService.deleteEvent(req.params.id, adminId);
      res.json({ success: true, message: 'Event deleted successfully' });
    } catch (error) {
      logger.error('Delete event error:', error);
      next(error);
    }
  }
}

module.exports = new EventController(); 