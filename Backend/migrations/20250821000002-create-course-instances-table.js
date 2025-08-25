'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('course_instances', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.literal('gen_random_uuid()'),
        primaryKey: true
      },
      template_id: {
        type: Sequelize.UUID,
        allowNull: false,
        references: { model: 'course_templates', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      start_time: {
        type: Sequelize.DATE,
        allowNull: false
      },
      end_time: {
        type: Sequelize.DATE,
        allowNull: false
      },
      capacity_override: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      is_cancelled: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      cancellation_reason: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false,
        defaultValue: 'scheduled'
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW')
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.fn('NOW')
      }
    });

    // Unique constraint to prevent duplicates
    await queryInterface.addConstraint('course_instances', {
      fields: ['template_id', 'start_time'],
      type: 'unique',
      name: 'course_instances_template_start_unique'
    });
  },

  async down(queryInterface) {
    await queryInterface.removeConstraint('course_instances', 'course_instances_template_start_unique');
    await queryInterface.dropTable('course_instances');
  }
};


