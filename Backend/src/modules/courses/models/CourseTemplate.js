const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/database');

const CourseTemplate = sequelize.define('CourseTemplate', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: true,
      len: [3, 200]
    }
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  coach_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  duration_minutes: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 15,
      max: 480 // 8 hours max
    }
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: {
      min: 1,
      max: 100
    }
  },
  banner_url: {
    type: DataTypes.STRING,
    allowNull: true,
    validate: {
      isUrl: true
    }
  },
  category: {
    type: DataTypes.ENUM(
      'fitness',
      'cardio', 
      'strength',
      'yoga',
      'pilates',
      'crossfit',
      'boxing',
      'martial_arts',
      'swimming',
      'cycling',
      'running',
      'dance',
      'aerobics',
      'stretching',
      'rehabilitation',
      'other'
    ),
    allowNull: false,
    defaultValue: 'fitness'
  },
  gender: {
    type: DataTypes.ENUM('female_only', 'mixte'),
    allowNull: false,
    defaultValue: 'mixte'
  },
  // Recurrence settings
  is_recurring: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  recurrence_pattern: {
    type: DataTypes.ENUM('weekly', 'daily', 'custom'),
    allowNull: true
  },
  recurrence_start_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  recurrence_end_date: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  // For weekly recurrence - which days of the week
  days_of_week: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Array of day numbers (0=Sunday, 1=Monday, etc.)'
  },
  // Start time for the course (time only, applied to each recurrence date)
  start_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  // Status
  is_active: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
}, {
  tableName: 'course_templates',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['coach_id']
    },
    {
      fields: ['is_recurring']
    },
    {
      fields: ['is_active']
    }
  ]
});

module.exports = CourseTemplate;
