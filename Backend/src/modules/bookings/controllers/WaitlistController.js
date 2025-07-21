const WaitlistService = require('../services/WaitlistService');
const logger = require('../../../config/logger');

class WaitlistController {
  /**
   * Join the waitlist for a course
   */
  async joinWaitlist(req, res, next) {
    try {
      const userId = req.user.id;
      const { course_id } = req.body;
      const result = await WaitlistService.joinWaitlist(userId, course_id);
      res.status(201).json({
        success: true,
        message: 'Joined waitlist successfully',
        data: result
      });
    } catch (error) {
      logger.error('Join waitlist error:', error);
      next(error);
    }
  }
}

module.exports = new WaitlistController(); 