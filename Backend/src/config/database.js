const { Sequelize } = require('sequelize');

// Database configuration
const config = {
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'stage_db',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'nemri',
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  dialectOptions: {
    ssl: process.env.NODE_ENV === 'production' ? {
      require: true,
      rejectUnauthorized: false
    } : false
  }
};

// Create Sequelize instance
const sequelize = new Sequelize(config);

// Test database connection
async function connectDatabase() {
  try {
    console.log('🔄 Attempting to connect to database...');
    console.log(`📊 Database: ${config.database} at ${config.host}:${config.port}`);
    
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully');
    
    // Sync models in development - DISABLED due to schema issues
    if (process.env.NODE_ENV === 'development') {
      console.log('⚠️  Database sync completely disabled to prevent schema errors');
      console.log('💡 To fix schema issues, run migrations manually after resolving conflicts');
    }
    
    return sequelize;
  } catch (error) {
    console.error('❌ Unable to connect to database:', error.message);
    console.error('💡 Please check:');
    console.error('   - PostgreSQL server is running');
    console.error('   - Database credentials are correct');
    console.error('   - Database exists or can be created');
    throw error;
  }
}

module.exports = {
  sequelize,
  connectDatabase
};
