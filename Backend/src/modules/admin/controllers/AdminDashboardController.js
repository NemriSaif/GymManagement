const Course = require('../../courses/models/Course');
const User = require('../../users/models/User');
const Booking = require('../../bookings/models/Booking');
const logger = require('../../../config/logger');

class AdminDashboardController {
  /**
   * Get dashboard statistics for admin
   */
  static async getDashboardStats(req, res) {
    try {
      logger.info('Admin dashboard stats requested');

      // Get basic counts without complex associations for now
      const [totalCourses, totalUsers, totalBookings] = await Promise.all([
        Course.count().catch(err => {
          logger.error('Error counting courses:', err);
          return 0;
        }),
        User.count().catch(err => {
          logger.error('Error counting users:', err);
          return 0;
        }),
        Booking.count().catch(err => {
          logger.error('Error counting bookings:', err);
          return 0;
        })
      ]);

      // Get simple recent bookings without complex joins
      const recentBookings = await Booking.findAll({
        limit: 5,
        order: [['createdAt', 'DESC']]
      }).catch(err => {
        logger.error('Error fetching recent bookings:', err);
        return [];
      });

      // Get user role breakdown
      const roleStats = {
        admin: 0,
        coach: 0,
        client: 0
      };

      try {
        const users = await User.findAll({
          attributes: ['role']
        });
        
        users.forEach(user => {
          if (roleStats.hasOwnProperty(user.role)) {
            roleStats[user.role]++;
          }
        });
      } catch (err) {
        logger.error('Error getting user role breakdown:', err);
      }

      const dashboardStats = {
        totalCourses: totalCourses || 0,
        totalUsers: totalUsers || 0,
        totalBookings: totalBookings || 0,
        totalClients: roleStats.client || 0,
        totalCoaches: roleStats.coach || 0,
        totalAdmins: roleStats.admin || 0,
        recentBookings: recentBookings.map(booking => ({
          id: booking.id,
          courseName: 'Course Details', // Will implement proper join later
          userName: 'User Details', // Will implement proper join later
          userEmail: '',
          createdAt: booking.createdAt,
          status: booking.status || 'pending'
        }))
      };

      logger.info('Dashboard stats computed successfully:', dashboardStats);

      res.json({
        success: true,
        data: dashboardStats
      });

    } catch (error) {
      logger.error('Error fetching admin dashboard stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch dashboard statistics',
        error: process.env.NODE_ENV === 'development' ? error.message : undefined
      });
    }
  }
}

module.exports = AdminDashboardController;
