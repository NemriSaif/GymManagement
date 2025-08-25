const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/database');

const CourseInstance = sequelize.define('CourseInstance', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  template_id: {
    type: DataTypes.UUID,
    allowNull: false
    // Reference will be handled by associations
  },
  // Specific date and time for this instance
  start_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  end_time: {
    type: DataTypes.DATE,
    allowNull: false
  },
  // Instance-specific overrides (optional)
  capacity_override: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 1,
      max: 100
    }
  },
  is_cancelled: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  },
  cancellation_reason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Generated status
  status: {
    type: DataTypes.ENUM('scheduled', 'completed', 'cancelled'),
    allowNull: false,
    defaultValue: 'scheduled'
  }
}, {
  tableName: 'course_instances',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      fields: ['template_id']
    },
    {
      fields: ['start_time']
    },
    {
      fields: ['status']
    },
    {
      unique: true,
      fields: ['template_id', 'start_time']
    }
  ]
});

module.exports = CourseInstance;
