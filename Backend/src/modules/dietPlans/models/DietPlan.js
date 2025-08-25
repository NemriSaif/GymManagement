const { DataTypes } = require('sequelize');
const { sequelize } = require('../../../config/database');

const DietPlan = sequelize.define('DietPlan', {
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
  meals: {
    type: DataTypes.TEXT,
    allowNull: false,
    validate: {
      notEmpty: true
    }
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  total_calories: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  total_protein: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  total_carbs: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  total_fat: {
    type: DataTypes.FLOAT,
    allowNull: true
  },
  goal: {
    type: DataTypes.ENUM('weight_loss', 'weight_gain', 'maintenance', 'muscle_gain'),
    allowNull: true,
    defaultValue: 'maintenance'
  }
}, {
  tableName: 'diet_plans',
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at'
});

module.exports = DietPlan;
