"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "is_active", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    });
    // Optional index to speed up queries
    await queryInterface.addIndex("users", ["is_active"], { name: "users_is_active_idx" });
  },

  async down(queryInterface) {
    await queryInterface.removeIndex("users", "users_is_active_idx");
    await queryInterface.removeColumn("users", "is_active");
  },
};


