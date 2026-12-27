const { Op } = require('sequelize');
const Waitlist = require('../models/Waitlist');
const Course = require('../../courses/models/Course');
const WaitlistService = require('./WaitlistService');

async function processExpiredReservations() {
  const expiredReservations = await Waitlist.findAll({
    attributes: ['course_id'],
    where: {
      reservation_expires_at: { [Op.lt]: new Date() }
    },
    group: ['course_id']
  });

  for (const { course_id: courseId } of expiredReservations) {
    const offered = await Waitlist.sequelize.transaction(async (t) => {
      const course = await Course.findByPk(courseId, { transaction: t, lock: t.LOCK.UPDATE });
      return course ? await WaitlistService.offerFreePlaces(course, t) : [];
    });
    await WaitlistService.notifyOffered(offered);
  }
}

module.exports = { processExpiredReservations };
