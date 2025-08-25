const Course = require('../models/Course');
const User = require('../../users/models/User');
const Coach = require('../../coaches/models/Coach');
const logger = require('../../../config/logger');
const { Op } = require('sequelize');
const Booking = require('../../bookings/models/Booking');

class CourseService {
  /**
   * Create a new course (Admin only)
   * @param {Object} courseData - Course data
   * @param {string} adminId - Admin who is creating the course
   * @returns {Object} Created course
   */
  async createCourse(courseData, adminId) {
    try {
      const {
        title,
        description,
        coach_id,
        start_time,
        end_time,
        capacity,
        banner_url,
        category,
        gender,
        dates
      } = courseData;

      // Validate coach exists and is active
      const coach = await User.findOne({
        where: { 
          id: coach_id,
          role: 'coach',
          [Op.or]: [
            { is_blocked: false },
            { is_blocked: null }
          ]
        }
      });

      if (!coach) {
        throw new Error('Coach not found or is blocked');
      }

      // Validate time constraints
      const startTime = new Date(start_time);
      const endTime = new Date(end_time);
      
      if (endTime <= startTime) {
        throw new Error('End time must be after start time');
      }

      if (startTime <= new Date()) {
        throw new Error('Start time must be in the future');
      }

      // Create the course
      const course = await Course.create({
        title,
        description,
        coach_id,
        start_time: startTime,
        end_time: endTime,
        capacity,
        banner_url,
        category: category || 'fitness',
        gender: gender || 'mixte',
        dates: dates ? JSON.stringify(dates) : null
      });

      // Fetch the complete course with relationships
      const completeCourse = await this.getCourseById(course.id);

      logger.info(`Course created: ${title}`, {
        courseId: course.id,
        coachId: coach_id,
        adminId,
        capacity
      });

      return completeCourse;

    } catch (error) {
      logger.error('Error creating course:', error);
      throw error;
    }
  }

  /**
   * Get course by ID with full details
   * @param {string} courseId - Course ID
   * @returns {Object} Course with relationships
   */
  async getCourseById(courseId) {
    try {
      const course = await Course.findByPk(courseId);

      if (!course) {
        throw new Error('Course not found');
      }

      // Parse dates if it's a JSON string
      const courseData = course.toJSON();
      if (courseData.dates) {
        try {
          courseData.dates = JSON.parse(courseData.dates);
        } catch (e) {
          courseData.dates = null;
        }
      }

      return courseData;

    } catch (error) {
      logger.error('Error getting course by ID:', error);
      throw error;
    }
  }

  /**
   * Get all courses with filtering and pagination
   * @param {Object} options - Query options
   * @returns {Object} Paginated courses
   */
  async getAllCourses(options = {}) {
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
        upcoming_only = true
      } = options;

      const offset = (page - 1) * limit;
      const whereConditions = {};
      
      // Filter by category
      if (category) {
        whereConditions.category = category;
      }

      // Filter by coach
      if (coach_id) {
        whereConditions.coach_id = coach_id;
      }

      // Filter by gender
      if (gender) {
        whereConditions.gender = gender;
      }

      // Search in title and description
      if (search) {
        whereConditions[Op.or] = [
          { title: { [Op.iLike]: `%${search}%` } },
          { description: { [Op.iLike]: `%${search}%` } }
        ];
      }

      // Filter by date range
      if (start_date || end_date || upcoming_only) {
        const dateFilter = {};
        
        if (upcoming_only) {
          dateFilter[Op.gte] = new Date();
        }
        
        if (start_date) {
          dateFilter[Op.gte] = new Date(start_date);
        }
        
        if (end_date) {
          dateFilter[Op.lte] = new Date(end_date);
        }
        
        if (Object.keys(dateFilter).length > 0) {
          whereConditions.start_time = dateFilter;
        }
      }

      const result = await Course.findAndCountAll({
        where: whereConditions,
        include: [
          {
            model: require('../../users/models/User'),
            as: 'coach',
            attributes: ['id', 'name', 'email'],
            required: false // LEFT JOIN to include courses even if coach is missing
          }
        ],
        order: [['start_time', 'ASC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      // Parse dates for each course
      const courses = result.rows.map(course => {
        const courseData = course.toJSON();
        if (courseData.dates) {
          try {
            courseData.dates = JSON.parse(courseData.dates);
          } catch (e) {
            courseData.dates = null;
          }
        }
        return courseData;
      });

      return {
        courses,
        total: result.count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(result.count / limit)
      };

    } catch (error) {
      logger.error('Error getting all courses:', error);
      throw error;
    }
  }

  /**
   * Update course (Admin only)
   * @param {string} courseId - Course ID
   * @param {Object} updateData - Data to update
   * @param {string} adminId - Admin who is updating
   * @returns {Object} Updated course
   */
  async updateCourse(courseId, updateData, adminId) {
    try {
      const course = await Course.findByPk(courseId);
      
      if (!course) {
        throw new Error('Course not found');
      }

      const {
        title,
        description,
        coach_id,
        start_time,
        end_time,
        capacity,
        banner_url,
        category,
        gender,
        dates
      } = updateData;

      // Validate coach if being updated
      if (coach_id) {
        const coach = await User.findOne({
          where: { 
            id: coach_id,
            role: 'coach',
            [Op.or]: [
              { is_blocked: false },
              { is_blocked: null }
            ]
          }
        });

        if (!coach) {
          throw new Error('Coach not found or is blocked');
        }
      }

      // Validate category if being updated
      if (category) {
        const validCategories = ['fitness', 'cardio', 'yoga', 'strength', 'pilates', 'swimming', 'dance', 'martial_arts', 'crossfit', 'cycling'];
        if (!validCategories.includes(category)) {
          throw new Error('Invalid category. Must be one of: ' + validCategories.join(', '));
        }
      }

      // Validate time constraints if being updated
      if (start_time || end_time) {
        const newStartTime = start_time ? new Date(start_time) : course.start_time;
        const newEndTime = end_time ? new Date(end_time) : course.end_time;
        
        if (newEndTime <= newStartTime) {
          throw new Error('End time must be after start time');
        }
      }

      // Build update object with only provided fields
      const updateFields = {};
      
      if (title !== undefined) updateFields.title = title;
      if (description !== undefined) updateFields.description = description;
      if (coach_id !== undefined) updateFields.coach_id = coach_id;
      if (start_time !== undefined) updateFields.start_time = new Date(start_time);
      if (end_time !== undefined) updateFields.end_time = new Date(end_time);
      if (capacity !== undefined) updateFields.capacity = capacity;
      if (banner_url !== undefined) updateFields.banner_url = banner_url;
      if (category !== undefined) updateFields.category = category;
      if (gender !== undefined) updateFields.gender = gender;
      if (dates !== undefined) updateFields.dates = dates ? JSON.stringify(dates) : null;

      // Update the course
      const updatedCourse = await course.update(updateFields);

      // Fetch the complete updated course
      const completeUpdatedCourse = await this.getCourseById(updatedCourse.id);

      logger.info(`Course updated: ${courseId}`, {
        courseId,
        adminId,
        updatedFields: Object.keys(updateData)
      });

      return completeUpdatedCourse;

    } catch (error) {
      logger.error('Error updating course:', error);
      throw error;
    }
  }

  /**
   * Delete course (Admin only)
   * @param {string} courseId - Course ID
   * @param {string} adminId - Admin who is deleting
   * @returns {boolean} Success status
   */
  async deleteCourse(courseId, adminId) {
    try {
      const course = await Course.findByPk(courseId);
      
      if (!course) {
        throw new Error('Course not found');
      }

      // Check if course has started (optional business rule)
      if (course.start_time <= new Date()) {
        throw new Error('Cannot delete a course that has already started');
      }

      // Delete all bookings for this course first
      await Booking.destroy({ where: { course_id: courseId } });

      await course.destroy();

      logger.info(`Course deleted: ${courseId}`, {
        courseId,
        adminId,
        courseTitle: course.title
      });

      return true;

    } catch (error) {
      logger.error('Error deleting course:', error);
      throw error;
    }
  }

  /**
   * Get courses by coach
   * @param {string} coachId - Coach ID
   * @param {Object} options - Query options
   * @returns {Object} Coach's courses
   */
  async getCoursesByCoach(coachId, options = {}) {
    try {
      const {
        page = 1,
        limit = 10,
        upcoming_only = true
      } = options;

      const whereConditions = { coach_id: coachId };
      
      if (upcoming_only) {
        whereConditions.start_time = { [Op.gte]: new Date() };
      }

      const offset = (page - 1) * limit;

      const result = await Course.findAndCountAll({
        where: whereConditions,
        order: [['start_time', 'ASC']],
        limit: parseInt(limit),
        offset: parseInt(offset)
      });

      // Parse dates for each course
      const courses = result.rows.map(course => {
        const courseData = course.toJSON();
        if (courseData.dates) {
          try {
            courseData.dates = JSON.parse(courseData.dates);
          } catch (e) {
            courseData.dates = null;
          }
        }
        return courseData;
      });

      return {
        courses,
        total: result.count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(result.count / limit)
      };

    } catch (error) {
      logger.error('Error getting courses by coach:', error);
      throw error;
    }
  }
}

module.exports = new CourseService();
