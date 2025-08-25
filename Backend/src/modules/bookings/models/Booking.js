const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/database');

const Booking = sequelize.define('Booking', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  course_id: {
    type: DataTypes.UUID,
    allowNull: true, // Made nullable since we might have course_instance_id instead
    references: {
      model: 'courses',
      key: 'id'
    }
  },
  course_instance_id: {
    type: DataTypes.UUID,
    allowNull: true
    // Remove direct reference - will be handled by associations
  },
  booking_date: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  status: {
    type: DataTypes.ENUM('confirmed', 'cancelled', 'pending'),
    allowNull: false,
    defaultValue: 'confirmed'
  },
  reminder_sent: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
    comment: 'Whether a reminder email has been sent for this booking'
  }
}, {
  tableName: 'bookings',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
  indexes: [
    {
      unique: true,
      fields: ['user_id', 'course_id'],
      where: {
        course_id: { [require('sequelize').Op.not]: null }
      }
    },
    {
      unique: true,
      fields: ['user_id', 'course_instance_id'],
      where: {
        course_instance_id: { [require('sequelize').Op.not]: null }
      }
    }
  ]
});

// Associations (for use in service includes)
const Course = require('../../courses/models/Course');
const CourseInstance = require('../../courses/models/CourseInstance');
const User = require('../../users/models/User');

Booking.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
Booking.belongsTo(CourseInstance, { foreignKey: 'course_instance_id', as: 'courseInstance' });
Booking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = Booking;
