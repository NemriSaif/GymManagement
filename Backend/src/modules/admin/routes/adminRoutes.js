const express = require('express');
const AdminDashboardController = require('../controllers/AdminDashboardController');
const authMiddleware = require('../../auth/middleware/authMiddleware');
const { adminOnly } = require('../../auth/middleware/roleMiddleware');

const router = express.Router();

// Apply authentication and admin-only access to all routes
router.use(authMiddleware, adminOnly);

/**
 * GET /api/admin/dashboard/stats
 * Get dashboard statistics (Admin only)
 */
router.get('/dashboard/stats', AdminDashboardController.getDashboardStats);

module.exports = router;
