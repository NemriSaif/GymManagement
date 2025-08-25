const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/database');

const Course = sequelize.define('Course', {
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
  start_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  end_time: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      isAfterStart() {
        if (this.end_time <= this.start_time) {
          throw new Error('End time must be after start time');
        }
      }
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
      isUrlOrEmpty(value) {
        if (value && value.trim() !== '') {
          if (!/^https?:\/\/.+/.test(value)) {
            throw new Error('Banner URL must be a valid URL');
          }
        }
      }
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
  dates: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'JSON array of recurring dates'
  }
}, {
  tableName: 'courses',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = Course;
