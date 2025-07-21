const CourseService = require('../services/CourseService');
const logger = require('../../../config/logger');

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

module.exports = new CourseController();
