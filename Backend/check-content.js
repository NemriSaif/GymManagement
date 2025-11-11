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

async function checkContent() {
  try {
    console.log('🔄 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connection successful');

    // Check events table structure first
    console.log('\n📅 Checking Events Table Structure:');
    const [eventColumns] = await sequelize.query(`
      SELECT column_name
      FROM information_schema.columns
      WHERE table_name = 'events'
      ORDER BY ordinal_position;
    `);

    console.log('Event columns:');
    eventColumns.forEach(col => {
      console.log(`  - ${col.column_name}`);
    });

    // Check events with available columns
    const [events] = await sequelize.query(`
      SELECT id, title, description, date, location, created_at
      FROM events
      ORDER BY created_at DESC
      LIMIT 10;
    `);
    console.log(`\n📚 Total events found: ${events.length}`);
    events.forEach((event, index) => {
      console.log(`${index + 1}. ${event.title}`);
      console.log(`   Date: ${event.date}`);
      console.log(`   Location: ${event.location || 'N/A'}`);
    });

    // Check news
    console.log('\n📰 Checking News:');
    const [news] = await sequelize.query(`
      SELECT id, title, content, created_at
      FROM news
      ORDER BY created_at DESC
      LIMIT 10;
    `);
    console.log(`📚 Total news items found: ${news.length}`);
    news.forEach((item, index) => {
      console.log(`${index + 1}. ${item.title}`);
      console.log(`   Created: ${item.created_at}`);
    });

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await sequelize.close();
  }
}

checkContent();