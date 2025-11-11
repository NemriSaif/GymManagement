require('dotenv').config();
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASSWORD,
  {
    host: process.env.DB_HOST,
    dialect: 'postgres',
    logging: false
  }
);

async function checkData() {
  try {
    console.log('🔍 Checking February 2026 data...\n');

    // Check courses
    const [courses] = await sequelize.query(`
      SELECT id, title, start_time, end_time, capacity, category, banner_url
      FROM courses 
      WHERE start_time >= '2026-02-01' AND start_time < '2026-03-01'
      ORDER BY start_time
    `);
    console.log('📚 Courses for Feb 2026:', courses.length);
    courses.forEach(c => {
      console.log(`  - ${c.title}`);
      console.log(`    Start: ${c.start_time}`);
      console.log(`    End: ${c.end_time}`);
      console.log(`    Category: ${c.category}`);
      console.log(`    Banner: ${c.banner_url ? 'Yes' : 'No'}`);
    });

    // Check events
    const [events] = await sequelize.query(`
      SELECT id, title, date, published, location
      FROM events 
      WHERE date >= '2026-02-01' AND date < '2026-03-01'
      ORDER BY date
    `);
    console.log('\n🎉 Events for Feb 2026:', events.length);
    events.forEach(e => {
      console.log(`  - ${e.title}`);
      console.log(`    Date: ${e.date}`);
      console.log(`    Published: ${e.published}`);
      console.log(`    Location: ${e.location}`);
    });

    // Check what the API would return for courses (upcoming filter)
    const [upcomingCourses] = await sequelize.query(`
      SELECT id, title, start_time, end_time
      FROM courses 
      WHERE start_time >= NOW()
      ORDER BY start_time
      LIMIT 5
    `);
    console.log('\n🔥 Upcoming Courses (what API returns):', upcomingCourses.length);
    upcomingCourses.forEach(c => {
      console.log(`  - ${c.title} at ${c.start_time}`);
    });

    // Check what the API would return for events
    const [upcomingEvents] = await sequelize.query(`
      SELECT id, title, date
      FROM events 
      WHERE date >= NOW() AND published = true
      ORDER BY date
      LIMIT 5
    `);
    console.log('\n🎊 Upcoming Events (what API returns):', upcomingEvents.length);
    upcomingEvents.forEach(e => {
      console.log(`  - ${e.title} at ${e.date}`);
    });

    await sequelize.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkData();
