import { notificationsAPI } from './api';

class NotificationService {
  // Get all notifications for the current user
  static async getNotifications() {
    try {
      const response = await notificationsAPI.getAll();
      return { success: true, data: response.data };
    } catch (error) {
      // Don't log 404 errors for notifications API
      if (error.response?.status !== 404) {
        console.error('Failed to fetch notifications:', error);
      }
      return { success: false, data: [], error: error.message };
    }
  }

  // Mark notification as read
  static async markAsRead(notificationId) {
    try {
      const response = await notificationsAPI.markAsRead(notificationId);
      return response.data;
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      return { success: false, error: error.message };
    }
  }

  // Mark all notifications as read
  static async markAllAsRead() {
    try {
      const response = await notificationsAPI.markAllAsRead();
      return response.data;
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      return { success: false, error: error.message };
    }
  }

  // Delete notification
  static async deleteNotification(notificationId) {
    try {
      const response = await notificationsAPI.delete(notificationId);
      return response.data;
    } catch (error) {
      console.error('Failed to delete notification:', error);
      return { success: false, error: error.message };
    }
  }

  // Get unread count
  static async getUnreadCount() {
    try {
      const response = await notificationsAPI.getUnreadCount();
      return response.data;
    } catch (error) {
      console.error('Failed to fetch unread count:', error);
      return { success: false, count: 0, error: error.message };
    }
  }

  // Create notification (for testing purposes or admin actions)
  static async createNotification(notificationData) {
    try {
      // For now, just return success since we don't have a backend endpoint
      return { success: true, data: notificationData };
    } catch (error) {
      console.error('Failed to create notification:', error);
      return { success: false, error: error.message };
    }
  }
}

export default NotificationService;
