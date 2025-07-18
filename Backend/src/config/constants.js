// Server configuration - PORT must be set in environment
if (!process.env.PORT) {
  console.error('❌ SECURITY ERROR: PORT environment variable is required!');
  console.error('💡 Please set PORT in your .env file');
  process.exit(1);
}

const PORT = process.env.PORT;

// JWT configuration - NEVER use fallback values for secrets!
if (!process.env.JWT_SECRET) {
  console.error('❌ SECURITY ERROR: JWT_SECRET environment variable is required!');
  console.error('💡 Please set JWT_SECRET in your .env file');
  process.exit(1);
}

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

// User roles
const USER_ROLES = {
  ADMIN: 'admin',
  COACH: 'coach',
  CLIENT: 'client'
};

// Pagination defaults
const PAGINATION = {
  DEFAULT_PAGE: 1,
  DEFAULT_LIMIT: 10,
  MAX_LIMIT: 100
};

// File upload settings - No fallbacks for security
if (!process.env.UPLOAD_PATH) {
  console.error('❌ SECURITY ERROR: UPLOAD_PATH environment variable is required!');
  console.error('💡 Please set UPLOAD_PATH in your .env file');
  process.exit(1);
}

const UPLOAD = {
  MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE) || 5 * 1024 * 1024, // Keep this fallback as it's not sensitive
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  ALLOWED_DOCUMENT_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  UPLOAD_PATH: process.env.UPLOAD_PATH
};

// Course settings
const COURSE = {
  MIN_CAPACITY: 1,
  MAX_CAPACITY: 50,
  BOOKING_WINDOW_HOURS: 24, // How many hours before class starts can users book
  CANCELLATION_WINDOW_HOURS: 2 // How many hours before class starts can users cancel
};

// Booking statuses
const BOOKING_STATUS = {
  PENDING: 'pending',
  CONFIRMED: 'confirmed',
  CANCELLED: 'cancelled',
  COMPLETED: 'completed',
  NO_SHOW: 'no_show'
};

// Course categories
const COURSE_CATEGORIES = [
  'fitness',
  'yoga',
  'pilates',
  'cardio',
  'strength',
  'flexibility',
  'dance',
  'martial-arts',
  'swimming',
  'cycling',
  'crossfit',
  'rehabilitation',
  'other'
];

// Course levels
const COURSE_LEVELS = [
  'beginner',
  'intermediate',
  'advanced',
  'all-levels'
];

// Membership types
const MEMBERSHIP_TYPES = [
  'basic',
  'premium',
  'vip',
  'student',
  'senior'
];

// Days of the week
const DAYS_OF_WEEK = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday'
];

// Email templates
const EMAIL_TEMPLATES = {
  WELCOME: 'welcome',
  PASSWORD_RESET: 'password_reset',
  BOOKING_CONFIRMATION: 'booking_confirmation',
  BOOKING_REMINDER: 'booking_reminder',
  BOOKING_CANCELLATION: 'booking_cancellation'
};

// API response messages
const MESSAGES = {
  SUCCESS: {
    CREATED: 'Resource created successfully',
    UPDATED: 'Resource updated successfully',
    DELETED: 'Resource deleted successfully',
    RETRIEVED: 'Resource retrieved successfully'
  },
  ERROR: {
    NOT_FOUND: 'Resource not found',
    UNAUTHORIZED: 'Unauthorized access',
    FORBIDDEN: 'Insufficient permissions',
    VALIDATION: 'Validation error',
    SERVER_ERROR: 'Internal server error',
    DUPLICATE: 'Resource already exists'
  }
};

module.exports = {
  PORT,
  JWT_SECRET,
  JWT_EXPIRES_IN,
  USER_ROLES,
  PAGINATION,
  UPLOAD,
  COURSE,
  BOOKING_STATUS,
  COURSE_CATEGORIES,
  COURSE_LEVELS,
  MEMBERSHIP_TYPES,
  DAYS_OF_WEEK,
  EMAIL_TEMPLATES,
  MESSAGES
};
