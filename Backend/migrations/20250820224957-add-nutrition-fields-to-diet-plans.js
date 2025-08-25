'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const table = await queryInterface.describeTable('diet_plans');

    if (!table.total_calories) {
      await queryInterface.addColumn('diet_plans', 'total_calories', {
        type: Sequelize.INTEGER,
        allowNull: true
      });
    }

    if (!table.total_protein) {
      await queryInterface.addColumn('diet_plans', 'total_protein', {
        type: Sequelize.FLOAT,
        allowNull: true
      });
    }

    if (!table.total_carbs) {
      await queryInterface.addColumn('diet_plans', 'total_carbs', {
        type: Sequelize.FLOAT,
        allowNull: true
      });
    }

    if (!table.total_fat) {
      await queryInterface.addColumn('diet_plans', 'total_fat', {
        type: Sequelize.FLOAT,
        allowNull: true
      });
    }

    if (!table.goal) {
      await queryInterface.addColumn('diet_plans', 'goal', {
        type: Sequelize.ENUM('weight_loss', 'weight_gain', 'maintenance', 'muscle_gain'),
        allowNull: true,
        defaultValue: 'maintenance'
      });
    }
  },

  async down (queryInterface) {
    const table = await queryInterface.describeTable('diet_plans');

    if (table.total_calories) {
      await queryInterface.removeColumn('diet_plans', 'total_calories');
    }
    if (table.total_protein) {
      await queryInterface.removeColumn('diet_plans', 'total_protein');
    }
    if (table.total_carbs) {
      await queryInterface.removeColumn('diet_plans', 'total_carbs');
    }
    if (table.total_fat) {
      await queryInterface.removeColumn('diet_plans', 'total_fat');
    }
    if (table.goal) {
      await queryInterface.removeColumn('diet_plans', 'goal');
    }
  }
};
