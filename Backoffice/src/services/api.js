import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('admin_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    
    // Debug logging for course operations
    if (process.env.NODE_ENV === 'development' && config.url?.includes('/courses')) {
      console.log(`🔍 API Request: ${config.method?.toUpperCase()} ${config.url}`, {
        headers: config.headers,
        data: config.data,
        token: token ? 'Present' : 'Missing',
        fullPayload: JSON.stringify(config.data, null, 2)
      });
    }
    
    // Log API calls in development (only for errors)
    if (process.env.NODE_ENV === 'development' && config.url?.includes('/notifications')) {
      // Skip logging for notifications API calls to reduce console noise
      return config;
    }
    
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    // Log only important API responses in development (auth, invitations, errors)
    if (process.env.NODE_ENV === 'development') {
      const url = response.config.url;
      const method = response.config.method?.toUpperCase();
      
      // Only log important endpoints
      if (url?.includes('/auth/') || 
          url?.includes('/invite') || 
          url?.includes('/coaches/invite') || 
          url?.includes('/clients/invite')) {
        console.log(`✅ API Response: ${method} ${url}`, response.data);
      }
    }
    
    return response;
  },
  (error) => {
    // Debug logging for course operation errors
    if (error.config?.url?.includes('/courses')) {
      console.error('🚨 Course API Error:', {
        url: error.config.url,
        method: error.config.method?.toUpperCase(),
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        headers: error.response?.headers
      });
    }
    
    // Only log non-notification errors to reduce console noise
    if (!error.config?.url?.includes('/notifications')) {
      console.error('Response error:', error);
    }
    
    // Handle different error scenarios
    if (error.response) {
      const { status, data } = error.response;
      
      switch (status) {
        case 401:
          // Unauthorized - redirect to login
          localStorage.removeItem('admin_token');
          delete api.defaults.headers.common['Authorization'];
          window.location.href = '/login';
          toast.error('Session expired. Please login again.');
          break;
          
        case 403:
          toast.error('Access denied. Insufficient permissions.');
          break;
          
        case 404:
          toast.error('Resource not found.');
          break;
          
        case 422:
          // Validation errors
          if (data.errors && Array.isArray(data.errors)) {
            data.errors.forEach(err => {
              toast.error(err.message);
            });
          } else {
            toast.error(data.message || 'Validation error occurred.');
          }
          break;
          
        case 500:
          toast.error('Server error. Please try again later.');
          break;
          
        default:
          toast.error(data.message || 'An unexpected error occurred.');
      }
    } else if (error.request) {
      // Network error
      toast.error('Network error. Please check your connection.');
    } else {
      // Other errors
      toast.error('An unexpected error occurred.');
    }
    
    return Promise.reject(error);
  }
);

// API Methods
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  getProfile: () => api.get('/auth/profile'),
  logout: () => api.post('/auth/logout'),
};

export const usersAPI = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  create: (data) => api.post('/users', data),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  block: (id) => api.patch(`/users/${id}/block`),
  unblock: (id) => api.patch(`/users/${id}/unblock`),
};

export const coursesAPI = {
  getAll: (params) => api.get('/courses', { params }),
  getById: (id) => api.get(`/courses/${id}`),
  create: (data) => api.post('/courses', data),
  update: (id, data) => api.put(`/courses/${id}`, data),
  delete: (id) => api.delete(`/courses/${id}`),
  getCategories: () => api.get('/courses/categories'),
  getGenders: () => api.get('/courses/genders'),
  getCoursesByCoach: (coachId, params) => api.get(`/courses/coach/${coachId}`, { params }),
  getBookings: (id) => api.get(`/courses/${id}/bookings`),
  // Upcoming instances across all recurring templates
  getUpcomingInstances: (params) => api.get('/courses/instances', { params }),
  
  // Recurring course template endpoints
  templates: {
    getAll: (params) => api.get('/courses/templates', { params }),
    getById: (id) => api.get(`/courses/templates/${id}`),
    create: (data) => api.post('/courses/templates', data),
    update: (id, data) => api.put(`/courses/templates/${id}`, data),
    delete: (id) => api.delete(`/courses/templates/${id}`),
    generateInstances: (id, data) => api.post(`/courses/templates/${id}/generate`, data),
    getInstances: (id, params) => api.get(`/courses/templates/${id}/instances`, { params }),
  }
};

export const coachesAPI = {
  getAll: (params) => api.get('/users/role/coach', { params }),
  invite: (data) => api.post('/coaches/invite', data),
  getPendingInvitations: () => api.get('/coaches/pending-invitations'),
  cancelInvitation: (id) => api.delete(`/coaches/invitations/${id}`),
};

export const bookingsAPI = {
  getAll: (params) => api.get('/bookings', { params }),
  getById: (id) => api.get(`/bookings/${id}`),
  create: (data) => api.post('/bookings', data),
  update: (id, data) => api.put(`/bookings/${id}`, data),
  cancel: (id) => api.patch(`/bookings/${id}/cancel`),
  getStats: () => api.get('/bookings/stats'),
};

export const messagesAPI = {
  getConversations: () => api.get('/messages/conversations'),
  getMessages: (userId) => api.get(`/messages/conversation/${userId}`),
  sendMessage: (data) => {
    if (typeof FormData !== 'undefined' && data instanceof FormData) {
      return api.post('/messages/send', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
    }
    return api.post('/messages/send', data);
  },
  markAsRead: (messageId) => api.patch(`/messages/${messageId}/read`),
  deleteMessage: (messageId) => api.delete(`/messages/${messageId}`),
};

export const notificationsAPI = {
  getAll: () => Promise.resolve({ data: { data: [], total: 0 } }),
  markAsRead: (id) => Promise.resolve({ data: { success: true } }),
  markAllAsRead: () => Promise.resolve({ data: { success: true } }),
  delete: (id) => Promise.resolve({ data: { success: true } }),
  getUnreadCount: () => Promise.resolve({ data: { count: 0 } }),
};

export const reportsAPI = {
  getDashboardStats: () => api.get('/admin/dashboard/stats'), // Use new admin endpoint
  getUserStats: () => api.get('/reports/users'),
  getCourseStats: () => api.get('/reports/courses'),
  getBookingStats: () => api.get('/reports/bookings'),
  getRevenueStats: () => api.get('/reports/revenue'),
};

export const newsAPI = {
  getAll: () => api.get('/news'),
  getById: (id) => api.get(`/news/${id}`),
  create: (data) => api.post('/news', data),
  update: (id, data) => api.put(`/news/${id}`, data),
  delete: (id) => api.delete(`/news/${id}`),
};

export const eventsAPI = {
  getAll: () => api.get('/events'),
  getById: (id) => api.get(`/events/${id}`),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
};

export const uploadAPI = {
  uploadImage: (file) => {
    const formData = new FormData();
    formData.append('image', file);
    return api.post('/upload/image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  uploadCourseImage: (file) => {
    const formData = new FormData();
    formData.append('courseImage', file);
    return api.post('/upload/course-image', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  deleteImage: (publicId) => api.delete(`/upload/${publicId}`),
};

export const workoutPlansAPI = {
  getAll: (params = {}) => api.get('/workout-plans/admin', { params }),
  getById: (id) => api.get(`/workout-plans/admin/${id}`),
  create: (data) => api.post('/workout-plans/admin', data),
  update: (id, data) => api.put(`/workout-plans/admin/${id}`, data),
  delete: (id) => api.delete(`/workout-plans/admin/${id}`),
};

export const dietPlansAPI = {
  getAll: (params = {}) => api.get('/diet-plans/admin', { params }),
  getById: (id) => api.get(`/diet-plans/admin/${id}`),
  create: (data) => api.post('/diet-plans/admin', data),
  update: (id, data) => api.put(`/diet-plans/admin/${id}`, data),
  delete: (id) => api.delete(`/diet-plans/admin/${id}`),
};

export const coachRequestsAPI = {
  getAll: (params = {}) => api.get('/coaches/requests/admin/all', { params }),
};

export default api;
