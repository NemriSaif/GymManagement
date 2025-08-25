const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/database');

const Waitlist = sequelize.define('Waitlist', {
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
  joined_at: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW
  },
  reservation_expires_at: {
    type: DataTypes.DATE,
    allowNull: true,
    defaultValue: null,
    comment: 'If set, only this user can book until this time'
  }
}, {
  tableName: 'waitlists',
  timestamps: false
});

const User = require('../../users/models/User');
const Course = require('../../courses/models/Course');

Waitlist.belongsTo(User, { foreignKey: 'user_id', as: 'user' });
Waitlist.belongsTo(Course, { foreignKey: 'course_id', as: 'course' });

module.exports = Waitlist;