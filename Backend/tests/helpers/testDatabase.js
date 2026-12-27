// The tests drop every table, so they never use the database named in .env.
process.env.DB_NAME = process.env.TEST_DB_NAME || 'gym_management_test';
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = process.env.LOG_LEVEL || 'silent';
process.env.PORT = process.env.PORT || '3001';
process.env.JWT_SECRET = 'test-secret';
process.env.UPLOAD_PATH = 'uploads';
require('dotenv').config({ quiet: true });

const jwt = require('jsonwebtoken');
const { sequelize } = require('../../src/config/database');
const { defineAssociations, models } = require('../../src/database/associations');

defineAssociations();

const resetDatabase = () => sequelize.sync({ force: true });

const closeDatabase = () => sequelize.close();

const createUser = (name, role = 'client') =>
  models.User.create({
    name,
    email: `${name.toLowerCase().replace(/\s+/g, '.')}@example.com`,
    // Already hashed, so creating many users stays fast.
    password: '$2b$10$testtesttesttesttesttesttesttesttesttesttesttesttest',
    role
  });

const tokenFor = (user) => jwt.sign({ id: user.id }, process.env.JWT_SECRET);

module.exports = { sequelize, models, resetDatabase, closeDatabase, createUser, tokenFor };
