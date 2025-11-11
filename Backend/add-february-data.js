const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'stage_db',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'nemri',
  dialect: 'postgres',
  logging: false
});

async function addFebruaryData() {
  try {
    console.log('🔌 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connection established.\n');

    // Get a coach ID
    const [coaches] = await sequelize.query(`SELECT id FROM users WHERE role = 'coach' LIMIT 1`);
    if (coaches.length === 0) {
      console.error('❌ No coaches found. Please create a coach first.');
      process.exit(1);
    }
    const coachId = coaches[0].id;

    console.log('📝 Adding 3 courses for February 2026...\n');

    // Add all data in a transaction
    await sequelize.transaction(async (t) => {
      // Course 1
      const [template1] = await sequelize.query(`
        INSERT INTO course_templates (
          id, title, description, category, banner_url, capacity, 
          duration_minutes, coach_id, gender, is_recurring, start_time, 
          is_active, created_at, updated_at
        ) VALUES (
          gen_random_uuid(),
          'Morning Power Yoga',
          'Start your day with an energizing yoga session focused on strength and flexibility. Perfect for all levels.',
          'yoga',
          'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
          15,
          60,
          '${coachId}',
          'mixte',
          false,
          '07:00:00',
          true,
          NOW(),
          NOW()
        )
        RETURNING id
      `, { transaction: t });
      
      await sequelize.query(`
        INSERT INTO course_instances (
          id, template_id, start_time, end_time, status, created_at, updated_at
        ) VALUES (
          gen_random_uuid(),
          '${template1[0].id}',
          '2026-02-05 07:00:00',
          '2026-02-05 08:00:00',
          'scheduled',
          NOW(),
          NOW()
        )
      `, { transaction: t });
      console.log('✅ Morning Power Yoga - Feb 5, 2026 at 7:00 AM');

      // Course 2
      const [template2] = await sequelize.query(`
        INSERT INTO course_templates (
          id, title, description, category, banner_url, capacity, 
          duration_minutes, coach_id, gender, is_recurring, start_time, 
          is_active, created_at, updated_at
        ) VALUES (
          gen_random_uuid(),
          'HIIT Cardio Blast',
          'High-intensity interval training designed to burn calories and boost metabolism. Get ready to sweat!',
          'cardio',
          'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800',
          20,
          45,
          '${coachId}',
          'mixte',
          false,
          '18:00:00',
          true,
          NOW(),
          NOW()
        )
        RETURNING id
      `, { transaction: t });
      
      await sequelize.query(`
        INSERT INTO course_instances (
          id, template_id, start_time, end_time, status, created_at, updated_at
        ) VALUES (
          gen_random_uuid(),
          '${template2[0].id}',
          '2026-02-10 18:00:00',
          '2026-02-10 18:45:00',
          'scheduled',
          NOW(),
          NOW()
        )
      `, { transaction: t });
      console.log('✅ HIIT Cardio Blast - Feb 10, 2026 at 6:00 PM');

      // Course 3
      const [template3] = await sequelize.query(`
        INSERT INTO course_templates (
          id, title, description, category, banner_url, capacity, 
          duration_minutes, coach_id, gender, is_recurring, start_time, 
          is_active, created_at, updated_at
        ) VALUES (
          gen_random_uuid(),
          'Strength & Conditioning',
          'Build muscle and increase strength with our comprehensive weight training program. Includes proper form guidance.',
          'strength',
          'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
          12,
          75,
          '${coachId}',
          'mixte',
          false,
          '10:00:00',
          true,
          NOW(),
          NOW()
        )
        RETURNING id
      `, { transaction: t });
      
      await sequelize.query(`
        INSERT INTO course_instances (
          id, template_id, start_time, end_time, status, created_at, updated_at
        ) VALUES (
          gen_random_uuid(),
          '${template3[0].id}',
          '2026-02-15 10:00:00',
          '2026-02-15 11:15:00',
          'scheduled',
          NOW(),
          NOW()
        )
      `, { transaction: t });
      console.log('✅ Strength & Conditioning - Feb 15, 2026 at 10:00 AM\n');

      console.log('📝 Adding 3 events for February 2026...\n');

      // Events
      await sequelize.query(`
        INSERT INTO events (
          id, title, description, date, location, banner_url,
          created_by, published, created_at, updated_at
        ) VALUES 
        (
          gen_random_uuid(),
          'Valentine''s Couples Workout',
          'Celebrate Valentine''s Day with a fun partner workout! Bring your significant other, friend, or family member for a special couples training session.',
          '2026-02-14 10:00:00',
          'Main Gym Floor',
          'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=800',
          '${coachId}',
          true,
          NOW(),
          NOW()
        ),
        (
          gen_random_uuid(),
          'Nutrition Workshop: Meal Prep Basics',
          'Learn the fundamentals of meal preparation for fitness goals. Our nutritionist will guide you through planning, shopping, and preparing healthy meals for the week.',
          '2026-02-20 18:30:00',
          'Conference Room A',
          'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=800',
          '${coachId}',
          true,
          NOW(),
          NOW()
        ),
        (
          gen_random_uuid(),
          'Weekend Warrior Challenge',
          'Test your limits in our monthly fitness challenge! Complete various workout stations and compete for prizes. All fitness levels welcome.',
          '2026-02-28 09:00:00',
          'Outdoor Training Area',
          'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=800',
          '${coachId}',
          true,
          NOW(),
          NOW()
        )
      `, { transaction: t });
      
      console.log('✅ Valentine\'s Couples Workout - Feb 14, 2026 at 10:00 AM');
      console.log('✅ Nutrition Workshop - Feb 20, 2026 at 6:30 PM');
      console.log('✅ Weekend Warrior Challenge - Feb 28, 2026 at 9:00 AM\n');
    });

    console.log('✨ Done! All February 2026 data has been added successfully!\n');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

addFebruaryData();
