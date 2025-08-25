const CourseTemplate = require('../models/CourseTemplate');
const CourseInstance = require('../models/CourseInstance');
const User = require('../../users/models/User');
const Coach = require('../../coaches/models/Coach');
const logger = require('../../../config/logger');
const { Op } = require('sequelize');
const moment = require('moment');

class RecurringCourseService {
  /**
   * Create a new course template
   * @param {Object} templateData - Course template data
   * @param {string} adminId - Admin user ID
   * @returns {Promise<Object>} Created template
   */
  async createTemplate(templateData, adminId) {
    try {
      // Validate coach exists and is active
      const coach = await Coach.findOne({
        where: { id: templateData.coach_id },
        include: [{
          model: User,
          as: 'user',
          where: { 
            role: 'coach',
            is_active: true,
            is_blocked: false 
          }
        }]
      });

      if (!coach) {
        throw new Error('Coach not found or is inactive');
      }

      // Validate recurrence settings
      if (templateData.is_recurring) {
        if (!templateData.recurrence_pattern || !templateData.recurrence_start_date || !templateData.recurrence_end_date) {
          throw new Error('Recurrence pattern, start date, and end date are required for recurring courses');
        }

        if (moment(templateData.recurrence_end_date).isBefore(templateData.recurrence_start_date)) {
          throw new Error('End date must be after start date');
        }

        if (templateData.recurrence_pattern === 'weekly' && (!templateData.days_of_week || templateData.days_of_week.length === 0)) {
          throw new Error('Days of week are required for weekly recurrence');
        }
      }

      const template = await CourseTemplate.create(templateData);

      // If recurring, generate only the next upcoming instance
      if (template.is_recurring) {
        await this.generateNextInstance(template);
      }

      return await this.getTemplateById(template.id);
    } catch (error) {
      logger.error('Create course template error:', error);
      throw error;
    }
  }

  /**
   * Generate course instances for a recurring template
   * @param {Object} template - Course template
   * @returns {Promise<Array>} Generated instances
   */
  async generateInstances(template) {
    try {
      const instances = [];
      const startDate = moment(template.recurrence_start_date);
      const endDate = moment(template.recurrence_end_date);
      const startTime = template.start_time;
      const duration = template.duration_minutes;

      if (template.recurrence_pattern === 'weekly') {
        let currentDate = startDate.clone();
        
        while (currentDate.isSameOrBefore(endDate)) {
          // Check if current date's day of week is in the template's days_of_week
          const dayOfWeek = currentDate.day(); // 0 = Sunday, 1 = Monday, etc.
          
          if (template.days_of_week.includes(dayOfWeek)) {
            // Create datetime by combining date and time
            const instanceDateTime = moment(currentDate.format('YYYY-MM-DD') + ' ' + startTime, 'YYYY-MM-DD HH:mm:ss');
            const endDateTime = instanceDateTime.clone().add(duration, 'minutes');

            // Check if instance doesn't already exist
            const existingInstance = await CourseInstance.findOne({
              where: {
                template_id: template.id,
                start_time: instanceDateTime.toDate()
              }
            });

            if (!existingInstance) {
              const instance = await CourseInstance.create({
                template_id: template.id,
                start_time: instanceDateTime.toDate(),
                end_time: endDateTime.toDate()
              });
              instances.push(instance);
            }
          }
          
          currentDate.add(1, 'day');
        }
      }

      logger.info(`Generated ${instances.length} instances for template ${template.id}`);
      return instances;
    } catch (error) {
      logger.error('Generate instances error:', error);
      throw error;
    }
  }

  /**
   * Generate only the next upcoming instance for a recurring template
   */
  async generateNextInstance(template) {
    try {
      const moment = require('moment');
      const startDate = moment.max(moment(template.recurrence_start_date), moment().startOf('day'));
      const endDate = moment(template.recurrence_end_date);
      const startTime = template.start_time; // HH:mm:ss
      const duration = template.duration_minutes;

      let nextDate = null;

      if (template.recurrence_pattern === 'weekly') {
        let currentDate = startDate.clone();
        // Look ahead up to 365 days to find the next matching day
        for (let i = 0; i < 366 && currentDate.isSameOrBefore(endDate); i++) {
          const dayOfWeek = currentDate.day();
          if (template.days_of_week.includes(dayOfWeek)) {
            const instanceDateTime = moment(currentDate.format('YYYY-MM-DD') + ' ' + startTime, 'YYYY-MM-DD HH:mm:ss');
            if (instanceDateTime.isAfter(moment())) {
              nextDate = instanceDateTime;
              break;
            }
          }
          currentDate.add(1, 'day');
        }
      } else if (template.recurrence_pattern === 'daily') {
        // Next day from now within range
        let currentDate = startDate.clone();
        for (let i = 0; i < 366 && currentDate.isSameOrBefore(endDate); i++) {
          const instanceDateTime = moment(currentDate.format('YYYY-MM-DD') + ' ' + startTime, 'YYYY-MM-DD HH:mm:ss');
          if (instanceDateTime.isAfter(moment())) {
            nextDate = instanceDateTime;
            break;
          }
          currentDate.add(1, 'day');
        }
      }

      if (!nextDate) {
        return null;
      }

      const endDateTime = nextDate.clone().add(duration, 'minutes');

      // Upsert single next instance
      const existing = await CourseInstance.findOne({
        where: {
          template_id: template.id,
          start_time: nextDate.toDate()
        }
      });

      if (!existing) {
        await CourseInstance.create({
          template_id: template.id,
          start_time: nextDate.toDate(),
          end_time: endDateTime.toDate()
        });
      }

      return true;
    } catch (error) {
      logger.error('Generate next instance error:', error);
      throw error;
    }
  }

  /**
   * Get template with generated instances
   * @param {string} templateId - Template ID
   * @returns {Promise<Object>} Template with instances
   */
  async getTemplateById(templateId) {
    try {
      const template = await CourseTemplate.findByPk(templateId, {
        include: [
          {
            model: User,
            as: 'coach',
            attributes: ['id', 'name', 'email']
          },
          {
            model: CourseInstance,
            as: 'instances',
            where: { is_cancelled: false },
            required: false,
            order: [['start_time', 'ASC']]
          }
        ]
      });

      if (!template) {
        throw new Error('Course template not found');
      }

      return template;
    } catch (error) {
      logger.error('Get template by ID error:', error);
      throw error;
    }
  }

  /**
   * Get all templates with filtering
   * @param {Object} options - Filter options
   * @returns {Promise<Object>} Templates with pagination
   */
  async getAllTemplates(options = {}) {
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
      } = options;

      const where = {};
      const include = [
        {
          model: User,
          as: 'coach',
          attributes: ['id', 'first_name', 'last_name', 'email']
        }
      ];

      // Apply filters
      if (category) where.category = category;
      if (coach_id) where.coach_id = coach_id;
      if (gender) where.gender = gender;
      if (is_recurring !== undefined) where.is_recurring = is_recurring;
      if (is_active !== undefined) where.is_active = is_active;

      if (search) {
        where[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await CourseTemplate.findAndCountAll({
        where,
        include,
        limit: parseInt(limit),
        offset,
        order: [['created_at', 'DESC']],
        distinct: true
      });

      return {
        templates: rows,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(count / limit),
          total_count: count,
          limit: parseInt(limit)
        }
      };
    } catch (error) {
      logger.error('Get all templates error:', error);
      throw error;
    }
  }

  /**
   * Get upcoming course instances
   * @param {Object} options - Filter options
   * @returns {Promise<Object>} Course instances with pagination
   */
  async getUpcomingInstances(options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        category,
        coach_id,
        gender,
        search,
        days_ahead = 7
      } = options;

      const endDate = moment().add(days_ahead, 'days').endOf('day').toDate();
      const where = {
        start_time: {
          [Op.gte]: new Date(),
          [Op.lte]: endDate
        },
        is_cancelled: false
      };

      const include = [
        {
          model: CourseTemplate,
          as: 'template',
          include: [
            {
              model: User,
              as: 'coach',
              attributes: ['id', 'name', 'email']
            }
          ]
        }
      ];

      // Apply template-based filters
      const templateWhere = {};
      if (category) templateWhere.category = category;
      if (coach_id) templateWhere.coach_id = coach_id;
      if (gender) templateWhere.gender = gender;

      if (search) {
        templateWhere[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }

      if (Object.keys(templateWhere).length > 0) {
        include[0].where = templateWhere;
      }

      const offset = (page - 1) * limit;

      const { count, rows } = await CourseInstance.findAndCountAll({
        where,
        include,
        limit: parseInt(limit),
        offset,
        order: [['start_time', 'ASC']],
        distinct: true
      });

      return {
        instances: rows,
        pagination: {
          current_page: parseInt(page),
          total_pages: Math.ceil(count / limit),
          total_count: count,
          limit: parseInt(limit)
        }
      };
    } catch (error) {
      logger.error('Get upcoming instances error:', error);
      throw error;
    }
  }

  /**
   * Update course template
   * @param {string} templateId - Template ID
   * @param {Object} updateData - Update data
   * @returns {Promise<Object>} Updated template
   */
  async updateTemplate(templateId, updateData) {
    try {
      const template = await CourseTemplate.findByPk(templateId);
      if (!template) {
        throw new Error('Course template not found');
      }

      // If updating recurrence settings, regenerate instances
      const needsRegeneration = updateData.recurrence_start_date || 
                               updateData.recurrence_end_date || 
                               updateData.days_of_week || 
                               updateData.start_time ||
                               updateData.duration_minutes;

      await template.update(updateData);

      if (template.is_recurring && needsRegeneration) {
        // Delete future instances and regenerate
        await CourseInstance.destroy({
          where: {
            template_id: templateId,
            start_time: { [Op.gte]: new Date() }
          }
        });
        
        await this.generateInstances(template);
      }

      return await this.getTemplateById(templateId);
    } catch (error) {
      logger.error('Update template error:', error);
      throw error;
    }
  }

  /**
   * Cancel a specific course instance
   * @param {string} instanceId - Instance ID
   * @param {string} reason - Cancellation reason
   * @returns {Promise<Object>} Updated instance
   */
  async cancelInstance(instanceId, reason) {
    try {
      const instance = await CourseInstance.findByPk(instanceId);
      if (!instance) {
        throw new Error('Course instance not found');
      }

      await instance.update({
        is_cancelled: true,
        cancellation_reason: reason,
        status: 'cancelled'
      });

      // TODO: Notify booked users about cancellation

      return instance;
    } catch (error) {
      logger.error('Cancel instance error:', error);
      throw error;
    }
  }
}

module.exports = new RecurringCourseService();
