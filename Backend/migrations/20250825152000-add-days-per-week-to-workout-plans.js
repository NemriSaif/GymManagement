"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    const table = await queryInterface.describeTable("workout_plans");
    if (!table.days_per_week) {
      await queryInterface.addColumn("workout_plans", "days_per_week", {
        type: Sequelize.INTEGER,
        allowNull: true,
        defaultValue: 3,
      });
    }
  },

  async down(queryInterface) {
    const table = await queryInterface.describeTable("workout_plans");
    if (table.days_per_week) {
      await queryInterface.removeColumn("workout_plans", "days_per_week");
    }
  },
};


