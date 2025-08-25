'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('workout_plans');

    if (!table.exercises) {
      await queryInterface.addColumn('workout_plans', 'exercises', {
        type: Sequelize.JSON,
        allowNull: true,
        defaultValue: []
      });
    }

    if (!table.duration_weeks) {
      await queryInterface.addColumn('workout_plans', 'duration_weeks', {
        type: Sequelize.INTEGER,
        allowNull: true
      });
    }

    if (!table.level) {
      await queryInterface.addColumn('workout_plans', 'level', {
        type: Sequelize.ENUM('beginner', 'intermediate', 'advanced'),
        allowNull: true,
        defaultValue: 'beginner'
      });
    }

    if (!table.category) {
      await queryInterface.addColumn('workout_plans', 'category', {
        type: Sequelize.ENUM('strength', 'cardio', 'flexibility', 'full_body', 'upper_body', 'lower_body'),
        allowNull: true,
        defaultValue: 'strength'
      });
    }
  },

  async down (queryInterface) {
    const table = await queryInterface.describeTable('workout_plans');
    if (table.exercises) await queryInterface.removeColumn('workout_plans', 'exercises');
    if (table.duration_weeks) await queryInterface.removeColumn('workout_plans', 'duration_weeks');
    if (table.level) await queryInterface.removeColumn('workout_plans', 'level');
    if (table.category) await queryInterface.removeColumn('workout_plans', 'category');
  }
};
