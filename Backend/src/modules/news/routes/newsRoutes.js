const express = require('express');
const NewsController = require('../controllers/NewsController');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { adminOnly, anyRole } = require('../../auth/middleware/roleMiddleware');
const { body, param } = require('express-validator');
const { handleValidationErrors } = require('../../../middleware/validation');

const router = express.Router();

// All routes require authentication
router.use(authMiddleware);

// Public: Get all news
router.get('/', anyRole, NewsController.getAllNews);

// Public: Get news by ID
router.get('/:id', anyRole, param('id').isUUID().withMessage('News ID must be a valid UUID'), handleValidationErrors, NewsController.getNewsById);

// Admin: Create news
router.post(
  '/',
  adminOnly,
  body('title').notEmpty().withMessage('Title is required'),
  body('content').notEmpty().withMessage('Content is required'),
  // If publishing now, accept null publish_at; enforce 15 min only when scheduling
  body('publish_at')
    .optional({ nullable: true })
    .custom((value, { req }) => {
      if (req.body.published === true) return true;
      if (value == null || value === '') return true;
      const now = new Date();
      const minTime = new Date(now.getTime() + 15 * 60 * 1000);
      if (new Date(value) < minTime) {
        throw new Error('Publish time must be at least 15 minutes in the future');
      }
      return true;
    }),
  handleValidationErrors,
  NewsController.createNews
);

// Admin: Update news
router.put(
  '/:id',
  adminOnly,
  param('id').isUUID().withMessage('News ID must be a valid UUID'),
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('content').optional().notEmpty().withMessage('Content cannot be empty'),
  body('publish_at')
    .optional({ nullable: true })
    .custom((value, { req }) => {
      if (req.body.published === true) return true;
      if (value == null || value === '') return true;
      const now = new Date();
      const minTime = new Date(now.getTime() + 15 * 60 * 1000);
      if (new Date(value) < minTime) {
        throw new Error('Publish time must be at least 15 minutes in the future');
      }
      return true;
    }),
  handleValidationErrors,
  NewsController.updateNews
);

// Admin: Delete news
router.delete(
  '/:id',
  adminOnly,
  param('id').isUUID().withMessage('News ID must be a valid UUID'),
  handleValidationErrors,
  NewsController.deleteNews
);

module.exports = router; 