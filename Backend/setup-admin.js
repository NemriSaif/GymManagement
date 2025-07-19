const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// Import database connection
const { connectDatabase } = require('./src/config/database');

// Import User model
const User = require('./src/modules/users/models/User');

async function createAdminUser() {
  try {
    // Connect to database
    await connectDatabase();
    console.log('🔗 Connected to database');

    // Check if admin already exists
    const existingAdmin = await User.findOne({
      where: { email: 'admin@gym.com' }
    });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists!');
      console.log('📧 Email: admin@gym.com');
      console.log('🔐 Password: admin123');
      console.log('\n🎯 Use these credentials to login and get JWT token');
      process.exit(0);
    }

    // Hash password
    const hashedPassword = await bcrypt.hash('admin123', 10);

    // Create admin user
    const adminUser = await User.create({
      id: uuidv4(),
      name: 'System Administrator',
      email: 'admin@gym.com',
      password: hashedPassword,
      role: 'admin'
    });

    console.log('✅ Admin user created successfully!');
    console.log('👤 Admin Details:');
    console.log('   📧 Email: admin@gym.com');
    console.log('   🔐 Password: admin123');
    console.log('   👑 Role: admin');
    console.log('   🆔 ID:', adminUser.id);
    
    console.log('\n🎯 Next Steps:');
    console.log('1. Use these credentials to login:');
    console.log('   POST http://localhost:3001/api/auth/login');
    console.log('   Body: { "email": "admin@gym.com", "password": "admin123" }');
    console.log('');
    console.log('2. Copy the JWT token from the response');
    console.log('3. Use the token to test email endpoints');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    process.exit(1);
  }
}

createAdminUser();
