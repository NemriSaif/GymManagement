const RecurringCourseService = require('../services/RecurringCourseService');
const logger = require('../../../config/logger');

class RecurringCourseController {
  /**
   * Create a new course template
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createTemplate(req, res) {
    try {
      const adminId = req.user.id;
      const templateData = req.body;

      const template = await RecurringCourseService.createTemplate(templateData, adminId);

      res.status(201).json({
        success: true,
        message: 'Course template created successfully',
        data: template
      });

    } catch (error) {
      logger.error('Create course template error:', error);

      if (error.message.includes('not found') || error.message.includes('inactive') || 
          error.message.includes('required') || error.message.includes('validation')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create course template'
      });
    }
  }

  /**
   * Get all course templates
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllTemplates(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        category,
        coach_id,
        gender,
        search,
        is_recurring,
        is_active
      } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        category,
        coach_id,
        gender,
        search,
        is_recurring: is_recurring !== undefined ? is_recurring === 'true' : undefined,
        is_active: is_active !== undefined ? is_active === 'true' : undefined
      };

      const result = await RecurringCourseService.getAllTemplates(options);

      res.json({
        success: true,
        message: 'Course templates retrieved successfully',
        data: result
      });

    } catch (error) {
      logger.error('Get all templates error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve course templates'
      });
    }
  }

  /**
   * Get upcoming course instances
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getUpcomingInstances(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        category,
        coach_id,
        gender,
        search,
        days_ahead = 7
      } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        category,
        coach_id,
        gender,
        search,
        days_ahead: parseInt(days_ahead)
      };

      const result = await RecurringCourseService.getUpcomingInstances(options);

      res.json({
        success: true,
        message: 'Upcoming course instances retrieved successfully',
        data: result
      });

    } catch (error) {
      logger.error('Get upcoming instances error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve upcoming course instances'
      });
    }
  }

  /**
   * Get template by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getTemplateById(req, res) {
    try {
      const { id } = req.params;

      const template = await RecurringCourseService.getTemplateById(id);

      res.json({
        success: true,
        message: 'Course template retrieved successfully',
        data: template
      });

    } catch (error) {
      logger.error('Get template by ID error:', error);

      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve course template'
      });
    }
  }

  /**
   * Update course template
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateTemplate(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      const template = await RecurringCourseService.updateTemplate(id, updateData);

      res.json({
        success: true,
        message: 'Course template updated successfully',
        data: template
      });

    } catch (error) {
      logger.error('Update template error:', error);

      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      if (error.message.includes('validation') || error.message.includes('required')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to update course template'
      });
    }
  }

  /**
   * Cancel a specific course instance
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async cancelInstance(req, res) {
    try {
      const { instanceId } = req.params;
      const { reason } = req.body;

      const instance = await RecurringCourseService.cancelInstance(instanceId, reason);

      res.json({
        success: true,
        message: 'Course instance cancelled successfully',
        data: instance
      });

    } catch (error) {
      logger.error('Cancel instance error:', error);

      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to cancel course instance'
      });
    }
  }
}

module.exports = new RecurringCourseController();
