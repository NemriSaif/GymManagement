const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/database');

const WorkoutPlan = sequelize.define('WorkoutPlan', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  coach_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  },
  client_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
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
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  exercises: {
    type: DataTypes.JSON,
    allowNull: true,
    defaultValue: []
  },
  days_per_week: {
    type: DataTypes.INTEGER,
    allowNull: true,
    defaultValue: 3
  },
  duration_weeks: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  level: {
    type: DataTypes.ENUM('beginner', 'intermediate', 'advanced'),
    allowNull: true,
    defaultValue: 'beginner'
  },
  category: {
    type: DataTypes.ENUM('strength', 'cardio', 'flexibility', 'full_body', 'upper_body', 'lower_body'),
    allowNull: true,
    defaultValue: 'strength'
  }
}, {
  tableName: 'workout_plans',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = WorkoutPlan;
