const bcrypt = require('bcrypt');
const { Sequelize, DataTypes } = require('sequelize');

// Load database configuration
const config = require('./config/config.json');
const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

// Initialize Sequelize
const sequelize = new Sequelize(
  dbConfig.database,
  dbConfig.username,
  dbConfig.password,
  {
    host: dbConfig.host,
    dialect: dbConfig.dialect,
    logging: false
  }
);

// Define User model (simplified)
const User = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false
  },
  role: {
    type: DataTypes.ENUM('client', 'coach', 'admin'),
    defaultValue: 'client'
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  avatar: {
    type: DataTypes.STRING,
    allowNull: true
  }
}, {
  tableName: 'users',
  underscored: true
});

async function addCoaches() {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Hash password
    const hashedPassword = await bcrypt.hash('Coach@123', 10);
    console.log('✅ Password hashed successfully.');

    // Coach data
    const coaches = [
      {
        name: 'John Coach',
        email: 'john.coach@gym.com',
        password: hashedPassword,
        role: 'coach',
        is_active: true,
        avatar: 'https://i.pravatar.cc/150?img=12'
      },
      {
        name: 'Sarah Fitness',
        email: 'sarah.coach@gym.com',
        password: hashedPassword,
        role: 'coach',
        is_active: true,
        avatar: 'https://i.pravatar.cc/150?img=5'
      },
      {
        name: 'Mike Strong',
        email: 'mike.coach@gym.com',
        password: hashedPassword,
        role: 'coach',
        is_active: true,
        avatar: 'https://i.pravatar.cc/150?img=33'
      },
      {
        name: 'Emma Power',
        email: 'emma.coach@gym.com',
        password: hashedPassword,
        role: 'coach',
        is_active: true,
        avatar: 'https://i.pravatar.cc/150?img=9'
      },
      {
        name: 'Alex Martinez',
        email: 'alex.coach@gym.com',
        password: hashedPassword,
        role: 'coach',
        is_active: true,
        avatar: 'https://i.pravatar.cc/150?img=68'
      }
    ];

    // Insert coaches one by one
    for (const coachData of coaches) {
      try {
        // Check if coach already exists
        const existingCoach = await User.findOne({
          where: { email: coachData.email }
        });

        if (existingCoach) {
          console.log(`⚠️  Coach ${coachData.name} (${coachData.email}) already exists. Skipping...`);
          continue;
        }

        // Create coach
        const coach = await User.create(coachData);
        console.log(`✅ Coach ${coach.name} created successfully! ID: ${coach.id}`);
      } catch (error) {
        console.error(`❌ Error creating coach ${coachData.name}:`, error.message);
      }
    }

    // Verify coaches
    const allCoaches = await User.findAll({
      where: { role: 'coach' },
      attributes: ['id', 'name', 'email', 'role', 'is_active']
    });

    console.log('\n📋 All coaches in database:');
    console.table(allCoaches.map(c => ({
      ID: c.id,
      Name: c.name,
      Email: c.email,
      Role: c.role,
      Active: c.is_active
    })));

    console.log('\n✨ Done! You can now login with any of these coaches:');
    console.log('   Email: john.coach@gym.com');
    console.log('   Password: Coach@123');

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await sequelize.close();
  }
}

// Run the script
addCoaches();
