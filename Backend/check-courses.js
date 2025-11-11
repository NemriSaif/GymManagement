const { Sequelize } = require('sequelize');

// Database configuration
const sequelize = new Sequelize({
  host: 'localhost',
  port: 5432,
  database: 'stage_db',
  username: 'postgres',
  password: 'nemri',
  dialect: 'postgres',
  logging: false
});

async function checkCourses() {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connection successful');

    // Check if courses table exists
    const [results] = await sequelize.query(`
      SELECT EXISTS (
        SELECT 1
        FROM information_schema.tables
        WHERE table_name = 'courses'
      );
    `);

    const tableExists = results[0].exists;
    console.log('📋 Courses table exists:', tableExists);

    if (tableExists) {
      // Query all courses
      const [courses] = await sequelize.query(`
        SELECT id, title, description, coach_id, start_time, end_time, capacity, created_at
        FROM courses
        ORDER BY created_at DESC
        LIMIT 20;
      `);

      console.log('📚 Total courses found:', courses.length);
      console.log('📝 Courses:');

      if (courses.length === 0) {
        console.log('❌ No courses found in the database');
      } else {
        courses.forEach((course, index) => {
          console.log(`${index + 1}. ${course.title}`);
          console.log(`   ID: ${course.id}`);
          console.log(`   Coach ID: ${course.coach_id}`);
          console.log(`   Capacity: ${course.capacity}`);
          console.log(`   Time: ${course.start_time} - ${course.end_time}`);
          console.log(`   Created: ${course.created_at}`);
          console.log('---');
        });
      }
    } else {
      console.log('❌ Courses table does not exist');

      // List all available tables
      const [tables] = await sequelize.query(`
        SELECT table_name
        FROM information_schema.tables
        WHERE table_schema = 'public'
        ORDER BY table_name;
      `);

      console.log('📋 Available tables:');
      tables.forEach(table => {
        console.log(`  - ${table.table_name}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkCourses();