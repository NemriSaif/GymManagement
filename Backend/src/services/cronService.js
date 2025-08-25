const cron = require('node-cron');
const logger = require('../config/logger');
const RecurringCourseService = require('../modules/courses/services/RecurringCourseService');
const CourseTemplate = require('../modules/courses/models/CourseTemplate');

function startRecurringCoursesCron() {
  // Every minute: ensure only the next upcoming instance exists per active recurring template
  cron.schedule('* * * * *', async () => {
    try {
      const templates = await CourseTemplate.findAll({ where: { is_recurring: true, is_active: true } });
      for (const template of templates) {
        // Remove future instances beyond the next
        // Strategy: generate the next instance, then delete all other future instances except the next
        await RecurringCourseService.generateNextInstance(template);

        // Fetch all future instances
        const CourseInstance = require('../modules/courses/models/CourseInstance');
        const { Op } = require('sequelize');
        const instances = await CourseInstance.findAll({
          where: {
            template_id: template.id,
            start_time: { [Op.gte]: new Date() },
            is_cancelled: false
          },
          order: [['start_time', 'ASC']]
        });

        // Keep only the first (nearest) one
        if (instances.length > 1) {
          const toDelete = instances.slice(1).map(i => i.id);
          await CourseInstance.destroy({ where: { id: toDelete } });
        }
      }
    } catch (e) {
      logger.error('Recurring courses cron error:', e);
    }
  });
}

module.exports = { startRecurringCoursesCron };


