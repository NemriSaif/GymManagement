const { connectDatabase } = require('./src/config/database');
const User = require('./src/modules/users/models/User');
const Coach = require('./src/modules/coaches/models/Coach');

async function checkUsers() {
  try {
    await connectDatabase();

    // Get all users
    const users = await User.findAll({
      limit: 10
    });

    console.log('Users found:');
    users.forEach((user, index) => {
      console.log(`${index + 1}. ID: ${user.id}, Name: ${user.name}, Email: ${user.email}, Role: ${user.role}`);
    });

    // Get coaches separately
    const coaches = await Coach.findAll({
      limit: 5
    });

    console.log('\nCoaches found:');
    coaches.forEach((coach, index) => {
      console.log(`${index + 1}. ID: ${coach.id}, Specialization: ${coach.specialization}, Experience: ${coach.experience_years} years`);
    });

  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

checkUsers();