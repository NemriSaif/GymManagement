const Booking = require('../../bookings/models/Booking');
const Waitlist = require('../../bookings/models/Waitlist');
const User = require('../../users/models/User');
const Course = require('../models/Course');
const logger = require('../../../config/logger');

class CourseParticipantsController {
  /**
   * Get participants and waitlist for a course
   * GET /api/courses/:courseId/participants
   */
  async getCourseParticipants(req, res, next) {
    try {
      const { courseId } = req.params;
      const userId = req.user.id;
      const userRole = req.user.role;

      // Get course details
      const course = await Course.findByPk(courseId, {
        include: [
          {
            model: User,
            as: 'coach',
            attributes: ['id', 'name', 'email']
          }
        ]
      });

      if (!course) {
        return res.status(404).json({
          success: false,
          message: 'Course not found'
        });
      }

      // Check if user is the coach or admin
      if (userRole !== 'admin' && course.coach_id !== userId) {
        return res.status(403).json({
          success: false,
          message: 'You do not have permission to view this course participants'
        });
      }

      // Get confirmed bookings
      const bookings = await Booking.findAll({
        where: {
          course_id: courseId,
          status: 'confirmed'
        },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email', 'avatar', 'phone']
          }
        ],
        order: [['created_at', 'ASC']]
      });

      // Get waitlist
      const waitlist = await Waitlist.findAll({
        where: {
          course_id: courseId
        },
        include: [
          {
            model: User,
            as: 'user',
            attributes: ['id', 'name', 'email', 'avatar', 'phone']
          }
        ],
        order: [['joined_at', 'ASC']]
      });

      // Format response
      const participants = bookings.map(booking => ({
        id: booking.id,
        user: {
          id: booking.user.id,
          name: booking.user.name,
          email: booking.user.email,
          avatar: booking.user.avatar,
          phone: booking.user.phone
        },
        booking_date: booking.booking_date,
        created_at: booking.created_at
      }));

      const waitlistUsers = waitlist.map(entry => ({
        id: entry.id,
        user: {
          id: entry.user.id,
          name: entry.user.name,
          email: entry.user.email,
          avatar: entry.user.avatar,
          phone: entry.user.phone
        },
        joined_at: entry.created_at
      }));

      res.json({
        success: true,
        data: {
          course: {
            id: course.id,
            title: course.title,
            description: course.description,
            start_date: course.dates?.[0] || course.start_time,
            end_date: course.dates?.[course.dates?.length - 1] || course.end_time,
            start_time: course.start_time,
            end_time: course.end_time,
            max_participants: course.capacity || 0,
            current_participants: participants.length,
            status: 'scheduled' // Default status since Course model might not have this field
          },
          participants,
          waitlist: waitlistUsers,
          stats: {
            total_participants: participants.length,
            total_waitlist: waitlistUsers.length,
            available_spots: Math.max(0, (course.capacity || 0) - participants.length)
          }
        },
        message: 'Course participants retrieved successfully'
      });
    } catch (error) {
      logger.error('Get course participants error:', error);
      next(error);
    }
  }
}

module.exports = new CourseParticipantsController();
