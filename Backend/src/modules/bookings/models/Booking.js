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
    allowNull: false,
    references: {
      model: 'courses',
      key: 'id'
    }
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
      fields: ['user_id', 'course_id']
    }
  ]
});

// Associations (for use in service includes)
const Course = require('../../courses/models/Course');
const User = require('../../users/models/User');
Booking.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });
Booking.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = Booking;
