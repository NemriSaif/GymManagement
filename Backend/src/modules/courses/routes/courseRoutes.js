const express = require('express');
const CourseController = require('../controllers/CourseController');
const CourseParticipantsController = require('../controllers/CourseParticipantsController');
const {
  createCourseValidation,
  updateCourseValidation,
  courseIdValidation,
  coachIdValidation,
  courseQueryValidation
} = require('../validators/courseValidator');
const { param } = require('express-validator');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { adminOnly, anyRole } = require('../../auth/middleware/roleMiddleware');
const { handleValidationErrors } = require('../../../middleware/validation');

const router = express.Router();

// Apply authentication to all routes
router.use(authMiddleware);

// Include recurring course routes
router.use('/', require('./recurringCourseRoutes'));

// ===== COURSE ROUTES =====

/**
 * POST /api/courses
 * Create a new course (Admin only)
 */
router.post(
  '/',
  adminOnly,
  createCourseValidation,
  handleValidationErrors,
  CourseController.createCourse
);

/**
 * GET /api/courses
 * Get all courses with filtering
 * Accessible by all authenticated users
 */
router.get(
  '/',
  anyRole,
  courseQueryValidation,
  handleValidationErrors,
  CourseController.getAllCourses
);

/**
 * GET /api/courses/categories
 * Get available categories
 * Accessible by all authenticated users
 */
router.get(
  '/categories',
  anyRole,
  CourseController.getCategories
);

/**
 * GET /api/courses/genders
 * Get available genders
 * Accessible by all authenticated users
 */
router.get(
  '/genders',
  anyRole,
  CourseController.getGenders
);

/**
 * GET /api/courses/coach/:coachId
 * Get courses by coach
 * Accessible by coaches (own courses) and admins (any coach)
 */
router.get(
  '/coach/:coachId',
  anyRole,
  coachIdValidation,
  courseQueryValidation,
  handleValidationErrors,
  CourseController.getCoursesByCoach
);

/**
 * GET /api/courses/:courseId/participants
 * Get course participants and waitlist
 * Accessible by course coach and admins
 * IMPORTANT: This must come BEFORE /:id route to avoid parameter collision
 */
router.get(
  '/:courseId/participants',
  anyRole,
  param('courseId').isUUID().withMessage('Course ID must be a valid UUID'),
  handleValidationErrors,
  CourseParticipantsController.getCourseParticipants
);

/**
 * GET /api/courses/:id
 * Get course by ID
 * Accessible by all authenticated users
 */
router.get(
  '/:id',
  anyRole,
  courseIdValidation,
  handleValidationErrors,
  CourseController.getCourseById
);

/**
 * PUT /api/courses/:id
 * Update course (Admin only)
 */
router.put(
  '/:id',
  adminOnly,
  updateCourseValidation,
  handleValidationErrors,
  CourseController.updateCourse
);

/**
 * DELETE /api/courses/:id
 * Delete course (Admin only)
 */
router.delete(
  '/:id',
  adminOnly,
  courseIdValidation,
  handleValidationErrors,
  CourseController.deleteCourse
);

module.exports = router;
