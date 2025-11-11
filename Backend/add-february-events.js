const { Sequelize, DataTypes } = require('sequelize');
const path = require('path');
require('dotenv').config();

// Initialize Sequelize
const sequelize = new Sequelize({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'stage_db',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'nemri',
  dialect: 'postgres',
  logging: false
});

// Define Event model
const Event = sequelize.define('Event', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  event_date: {
    type: DataTypes.DATE,
    allowNull: false
  },
  location: {
    type: DataTypes.STRING,
    allowNull: true
  },
  banner_url: {
    type: DataTypes.STRING,
    allowNull: true
  },
  max_attendees: {
    type: DataTypes.INTEGER,
    allowNull: true
  },
  current_attendees: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('draft', 'published', 'cancelled'),
    defaultValue: 'published'
  }
}, {
  tableName: 'events',
  timestamps: true,
  underscored: true
});

async function addFebruaryEvents() {
  try {
    console.log('🔌 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connection established.');

    // Event data for February 2026
    const eventsData = [
      {
        title: 'Valentine\'s Couples Workout',
        description: 'Celebrate Valentine\'s Day with a fun partner workout! Bring your significant other, friend, or family member for a special couples training session.',
        event_date: '2026-02-14T10:00:00',
        location: 'Main Gym Floor',
        banner_url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800',
        max_attendees: 30,
        status: 'published'
      },
      {
        title: 'Nutrition Workshop: Meal Prep Basics',
        description: 'Learn the fundamentals of meal preparation for fitness goals. Our nutritionist will guide you through planning, shopping, and preparing healthy meals for the week.',
        event_date: '2026-02-20T18:30:00',
        location: 'Conference Room A',
        banner_url: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800',
        max_attendees: 25,
        status: 'published'
      },
      {
        title: 'Weekend Warrior Challenge',
        description: 'Test your limits in our monthly fitness challenge! Complete various workout stations and compete for prizes. All fitness levels welcome.',
        event_date: '2026-02-28T09:00:00',
        location: 'Outdoor Training Area',
        banner_url: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800',
        max_attendees: 50,
        status: 'published'
      }
    ];

    console.log('\n📝 Creating events...\n');

    for (const eventData of eventsData) {
      const event = await Event.create(eventData);
      console.log(`✅ Created event: ${event.title}`);
      console.log(`   📅 Date: ${new Date(event.event_date).toLocaleString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })}`);
      console.log(`   📍 Location: ${event.location}`);
      console.log(`   👥 Max Attendees: ${event.max_attendees}\n`);
    }

    // Display all February 2026 events
    console.log('📋 All February 2026 events:');
    const [febEvents] = await sequelize.query(`
      SELECT 
        title,
        event_date,
        location,
        max_attendees,
        current_attendees,
        status
      FROM events
      WHERE event_date >= '2026-02-01' AND event_date < '2026-03-01'
      ORDER BY event_date
    `);

    console.table(febEvents);

    console.log('✨ Done! All February 2026 events have been added.');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

addFebruaryEvents();
