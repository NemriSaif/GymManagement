const CourseService = require('../services/CourseService');
const logger = require('../../../config/logger');
const Booking = require('../../bookings/models/Booking');
const User = require('../../users/models/User');
const EmailService = require('../../../services/EmailService');
const Coach = require('../../coaches/models/Coach');

class CourseController {
  /**
   * Create a new course (Admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async createCourse(req, res) {
    try {
      const adminId = req.user.id;
      const courseData = req.body;

      if (courseData && typeof courseData.gender === 'object' && courseData.gender !== null) {
        courseData.gender = courseData.gender.value;
      }

      const course = await CourseService.createCourse(courseData, adminId);

      res.status(201).json({
        success: true,
        message: 'Course created successfully',
        data: course
      });

    } catch (error) {
      logger.error('Create course error:', error);

      if (error.message.includes('not found') || error.message.includes('blocked') || error.message.includes('inactive')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      if (error.message.includes('validation') || error.message.includes('time')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to create course'
      });
    }
  }

  /**
   * Get all courses with filtering
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getAllCourses(req, res) {
    try {
      const {
        page = 1,
        limit = 10,
        category,
        coach_id,
        gender,
        search,
        start_date,
        end_date,
        upcoming_only
      } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        category,
        coach_id,
        gender,
        search,
        start_date,
        end_date,
        upcoming_only: upcoming_only !== 'false' // Default to true unless explicitly false
      };

      const result = await CourseService.getAllCourses(options);

      res.json({
        success: true,
        message: 'Courses retrieved successfully',
        data: result
      });

    } catch (error) {
      logger.error('Get all courses error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve courses'
      });
    }
  }

  /**
   * Get course by ID
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCourseById(req, res) {
    try {
      const { id } = req.params;

      const course = await CourseService.getCourseById(id);

      res.json({
        success: true,
        message: 'Course retrieved successfully',
        data: course
      });

    } catch (error) {
      logger.error('Get course by ID error:', error);

      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve course'
      });
    }
  }

  /**
   * Update course (Admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async updateCourse(req, res) {
    try {
      const { id } = req.params;
      const adminId = req.user.id;
      const updateData = req.body;

      // Normalize gender if frontend sends an object like { value, label }
      if (updateData && typeof updateData.gender === 'object' && updateData.gender !== null) {
        updateData.gender = updateData.gender.value;
      }

      const course = await CourseService.updateCourse(id, updateData, adminId);

      res.json({
        success: true,
        message: 'Course updated successfully',
        data: course
      });

    } catch (error) {
      logger.error('Update course error:', error);

      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      if (error.message.includes('blocked') || error.message.includes('inactive') || error.message.includes('time')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to update course'
      });
    }
  }

  /**
   * Delete course (Admin only)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async deleteCourse(req, res) {
    try {
      const { id } = req.params;
      const adminId = req.user.id;

      // Find all users with confirmed or pending bookings for this course
      const bookings = await Booking.findAll({
        where: {
          course_id: id,
          status: ['confirmed', 'pending']
        },
        include: [{ model: User, as: 'user' }]
      });

      // Send email notifications to booked users
      for (const booking of bookings) {
        if (booking.user && booking.user.email) {
          try {
            await EmailService.sendEmail({
              to: booking.user.email,
              subject: 'Course Cancelled',
              html: generateCourseCancellationHTML(booking.user.name, false),
              text: `Dear ${booking.user.name},\nWe regret to inform you that the course you booked has been cancelled by the administrator. Please check the platform for alternatives.`
            });
          } catch (e) {
            logger.error(`Failed to send cancellation email to user: ${booking.user.email} - ${e.message}\n${e.stack}`);
          }
        }
      }

      // Notify the assigned coach
      const course = await CourseService.getCourseById(id);
      if (course && course.coach_id) {
        const coach = await User.findByPk(course.coach_id);
        if (coach && coach.email) {
          try {
            await EmailService.sendEmail({
              to: coach.email,
              subject: 'Course Cancelled',
              html: generateCourseCancellationHTML(coach.name, true),
              text: `Dear ${coach.name},\nThe course you were assigned to has been cancelled by the administrator.`
            });
          } catch (e) {
            logger.error(`Failed to send cancellation email to coach: ${coach.email} - ${e.message}\n${e.stack}`);
          }
        }
      }

      await CourseService.deleteCourse(id, adminId);

      res.json({
        success: true,
        message: 'Course deleted successfully'
      });

    } catch (error) {
      logger.error('Delete course error:', error);

      if (error.message.includes('not found')) {
        return res.status(404).json({
          success: false,
          message: error.message
        });
      }

      if (error.message.includes('already started')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      res.status(500).json({
        success: false,
        message: 'Failed to delete course'
      });
    }
  }

  /**
   * Get courses by coach (Coach access)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCoursesByCoach(req, res) {
    try {
      const { coachId } = req.params;
      const { page = 1, limit = 10, upcoming_only } = req.query;

      // If not admin, coaches can only see their own courses
      if (req.user.role !== 'admin' && req.user.id !== coachId) {
        return res.status(403).json({
          success: false,
          message: 'Access denied. You can only view your own courses.'
        });
      }

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        upcoming_only: upcoming_only !== 'false'
      };

      const result = await CourseService.getCoursesByCoach(coachId, options);

      res.json({
        success: true,
        message: 'Coach courses retrieved successfully',
        data: result
      });

    } catch (error) {
      logger.error('Get courses by coach error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve coach courses'
      });
    }
  }

  /**
   * Get my courses (Current coach's courses)
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getMyCourses(req, res) {
    try {
      const coachId = req.user.id;
      const { page = 1, limit = 10, upcoming_only } = req.query;

      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        upcoming_only: upcoming_only !== 'false'
      };

      const result = await CourseService.getCoursesByCoach(coachId, options);

      res.json({
        success: true,
        message: 'Your courses retrieved successfully',
        data: result
      });

    } catch (error) {
      logger.error('Get my courses error:', error);

      res.status(500).json({
        success: false,
        message: 'Failed to retrieve your courses'
      });
    }
  }

  /**
   * Get available categories
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getCategories(req, res) {
    try {
      const categories = [
        { value: 'fitness', label: 'Fitness' },
        { value: 'cardio', label: 'Cardio' },
        { value: 'yoga', label: 'Yoga' },
        { value: 'strength', label: 'Strength Training' },
        { value: 'pilates', label: 'Pilates' },
        { value: 'swimming', label: 'Swimming' },
        { value: 'dance', label: 'Dance' },
        { value: 'martial_arts', label: 'Martial Arts' },
        { value: 'crossfit', label: 'CrossFit' },
        { value: 'cycling', label: 'Cycling' }
      ];

      res.json({
        success: true,
        message: 'Categories retrieved successfully',
        data: categories
      });

    } catch (error) {
      logger.error('Get categories error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve categories'
      });
    }
  }

  /**
   * Get available genders
   * @param {Object} req - Express request object
   * @param {Object} res - Express response object
   */
  async getGenders(req, res) {
    try {
      const genders = [
        { value: 'mixte', label: 'Mixed' },
        { value: 'female_only', label: 'Female Only' }
      ];

      res.json({
        success: true,
        message: 'Genders retrieved successfully',
        data: genders
      });

    } catch (error) {
      logger.error('Get genders error:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to retrieve genders'
      });
    }
  }
}

// Helper to generate styled HTML for course cancellation (move outside class)
function generateCourseCancellationHTML(name, isCoach = false) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
        .button { display: inline-block; background: #667eea; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; color: #666; font-size: 0.9em; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Course Cancelled</h1>
        </div>
        <div class="content">
          <h2>Hello ${name},</h2>
          <p>${isCoach ? 'The course you were assigned to' : 'The course you booked'} has been <strong>cancelled by the administrator</strong>.</p>
          <p>Please check the platform for ${isCoach ? 'updates' : 'alternative courses'} or contact support for more information.</p>
          <div style="text-align: center;">
            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}" class="button">Go to Platform</a>
          </div>
        </div>
        <div class="footer">
          <p>Thank you for being part of our gym community.</p>
        </div>
      </div>
    </body>
    </html>
  `;
}

module.exports = new CourseController();
