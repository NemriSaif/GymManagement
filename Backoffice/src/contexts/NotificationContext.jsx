import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import NotificationService from '../services/notificationService';

const NotificationContext = createContext();

export const NotificationProvider = ({ children }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [apiAvailable, setApiAvailable] = useState(false);

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    setLoading(true);
    try {
      const response = await NotificationService.getNotifications();
      if (response.success) {
        setNotifications(response.data.notifications || []);
        setUnreadCount(response.data.unreadCount || 0);
        setApiAvailable(true);
      }
    } catch (error) {
      // Only try API once, then use fallback data
      if (!apiAvailable) {
        console.warn('Notifications API not available, using fallback data');
        setApiAvailable(false);
        
        // Use mock data as fallback when API is not available
        const mockNotifications = [
          { 
            id: 1, 
            message: 'New user registration', 
            time: '5 min ago', 
            read: false,
            created_at: new Date(Date.now() - 5 * 60 * 1000).toISOString()
          },
          { 
            id: 2, 
            message: 'Course booking cancelled', 
            time: '1 hour ago', 
            read: false,
            created_at: new Date(Date.now() - 60 * 60 * 1000).toISOString()
          },
          { 
            id: 3, 
            message: 'System backup completed', 
            time: '2 hours ago', 
            read: true,
            created_at: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
          },
        ];
        setNotifications(mockNotifications);
        setUnreadCount(mockNotifications.filter(n => !n.read).length);
      }
    } finally {
      setLoading(false);
    }
  }, [apiAvailable]);

  // Fetch unread count
  const fetchUnreadCount = useCallback(async () => {
    // Only try to fetch if we know the API is available
    if (!apiAvailable) return;
    
    try {
      const response = await NotificationService.getUnreadCount();
      if (response.success) {
        setUnreadCount(response.count || 0);
      }
    } catch (error) {
      // API became unavailable
      setApiAvailable(false);
      console.warn('Notifications API became unavailable');
    }
  }, [apiAvailable]);

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    try {
      const response = await NotificationService.markAsRead(notificationId);
      if (response.success) {
        setNotifications(prev => 
          prev.map(notification => 
            notification.id === notificationId 
              ? { ...notification, read: true }
              : notification
          )
        );
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (error) {
      console.warn('Notifications API not available, updating locally');
      // Update locally when API is not available
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true }
            : notification
        )
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  // Mark all notifications as read
  const markAllAsRead = async () => {
    try {
      // Optimistically update UI first
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, read: true }))
      );
      setUnreadCount(0);

      // Only try API call if available
      if (apiAvailable) {
        const response = await NotificationService.markAllAsRead();
        if (!response.success) {
          console.warn('Failed to mark all notifications as read on server');
        }
      }
    } catch (error) {
      console.warn('Error marking all notifications as read:', error.message);
    }
  };

  // Delete notification
  const deleteNotification = async (notificationId) => {
    try {
      // Find notification before deleting to check if it affects unread count
      const notificationToDelete = notifications.find(n => n.id === notificationId);
      
      // Optimistically update UI first
      setNotifications(prev => 
        prev.filter(notification => notification.id !== notificationId)
      );
      
      // Update unread count if the deleted notification was unread
      if (notificationToDelete && !notificationToDelete.read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }

      // Only try API call if available
      if (apiAvailable) {
        const response = await NotificationService.deleteNotification(notificationId);
        if (!response.success) {
          console.warn('Failed to delete notification on server');
        }
      }
    } catch (error) {
      console.warn('Error deleting notification:', error.message);
    }
  };

  // Add new notification (for real-time updates)
  const addNotification = (notification) => {
    setNotifications(prev => [notification, ...prev]);
    if (!notification.read) {
      setUnreadCount(prev => prev + 1);
    }
  };

  // Initialize notifications on mount
  useEffect(() => {
    fetchNotifications();
    
    // Set up polling for new notifications (every 2 minutes to reduce API calls)
    const interval = setInterval(fetchUnreadCount, 120000);
    
    return () => clearInterval(interval);
  }, [fetchNotifications, fetchUnreadCount]);

  const value = {
    notifications,
    unreadCount,
    loading,
    fetchNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    addNotification,
    fetchUnreadCount
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
