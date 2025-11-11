'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if avatar column exists before adding it
    const tableDescription = await queryInterface.describeTable('users');
    if (!tableDescription.avatar) {
      await queryInterface.addColumn('users', 'avatar', {
        type: Sequelize.STRING,
        allowNull: true,
        validate: {
          isUrl: true
        }
      });
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('users', 'avatar');
  }
};
