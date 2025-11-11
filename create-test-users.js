// Script to create or update test users
const bcrypt = require('bcrypt');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();

// Import database connection
const { connectDatabase } = require('./Backend/src/config/database');

// Import User model
const User = require('./Backend/src/modules/users/models/User');

async function createTestUsers() {
  try {
    // Connect to database
    await connectDatabase();
    console.log('🔗 Connected to database');

    const testPassword = 'password123';
    const hashedPassword = await bcrypt.hash(testPassword, 10);

    // Test users to create/update
    const testUsers = [
      {
        name: 'Test Coach',
        email: 'itsmedragonin2017@gmail.com',
        role: 'coach'
      },
      {
        name: 'Test Client',
        email: 'saifnemri2k21@gmail.com', 
        role: 'client'
      }
    ];

    for (const userData of testUsers) {
      // Check if user exists
      const existingUser = await User.findOne({
        where: { email: userData.email }
      });

      if (existingUser) {
        // Update password
        await existingUser.update({ password: hashedPassword });
        console.log(`✅ Updated password for ${userData.role}: ${userData.email}`);
      } else {
        // Create new user
        await User.create({
          id: uuidv4(),
          name: userData.name,
          email: userData.email,
          password: hashedPassword,
          role: userData.role,
          is_active: true,
          is_blocked: false
        });
        console.log(`✅ Created new ${userData.role}: ${userData.email}`);
      }
    }

    console.log('\n🎯 Test Credentials:');
    console.log('Coach: itsmedragonin2017@gmail.com / password123');
    console.log('Client: saifnemri2k21@gmail.com / password123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

createTestUsers();
