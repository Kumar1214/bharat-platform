'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Add categoryId column to Products
    await queryInterface.addColumn('Products', 'categoryId', {
      type: Sequelize.INTEGER,
      references: {
        model: 'ProductCategories',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'SET NULL',
      allowNull: true
    });

    // 2. Remove the old category ENUM column
    // Note: In SQLite, you can't easily drop columns without recreating the table, 
    // but Sequelize usually handles this if configured. For production (Postgres), it works fine.
    await queryInterface.removeColumn('Products', 'category');
  },

  async down(queryInterface, Sequelize) {
    // Restore the category column
    await queryInterface.addColumn('Products', 'category', {
      type: Sequelize.STRING, // Or the specific ENUM list if known
      allowNull: true
    });

    // Remove categoryId
    await queryInterface.removeColumn('Products', 'categoryId');
  }
};
