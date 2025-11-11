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

async function addFebruaryCourses() {
  try {
    await sequelize.transaction(async (t) => {
      console.log('🔌 Getting a coach...\n');
      
      // Get a coach
      const [coaches] = await sequelize.query(`
        SELECT id FROM users WHERE role = 'coach' LIMIT 1
      `, { transaction: t });

      if (coaches.length === 0) {
        throw new Error('No coach found in database');
      }

      const coachId = coaches[0].id;
      console.log(`✅ Found coach: ${coachId}\n`);

      console.log('📝 Adding 3 courses for February 2026...\n');

      // Add courses to the OLD courses table
      await sequelize.query(`
        INSERT INTO courses (
          id, title, description, coach_id, start_time, end_time,
          capacity, banner_url, category, gender, dates, created_at, updated_at
        ) VALUES 
        (
          gen_random_uuid(),
          'Morning Power Yoga',
          'Start your day with an energizing yoga session focusing on strength and flexibility.',
          '${coachId}',
          '2026-02-05 07:00:00',
          '2026-02-05 08:00:00',
          15,
          'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
          'yoga',
          'mixte',
          NULL,
          NOW(),
          NOW()
        ),
        (
          gen_random_uuid(),
          'HIIT Cardio Blast',
          'High-intensity interval training to boost your cardio and burn calories fast.',
          '${coachId}',
          '2026-02-10 18:00:00',
          '2026-02-10 18:45:00',
          20,
          'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800',
          'cardio',
          'mixte',
          NULL,
          NOW(),
          NOW()
        ),
        (
          gen_random_uuid(),
          'Strength & Conditioning',
          'Build muscle and improve overall strength with compound exercises and progressive overload.',
          '${coachId}',
          '2026-02-15 10:00:00',
          '2026-02-15 11:15:00',
          12,
          'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
          'strength',
          'mixte',
          NULL,
          NOW(),
          NOW()
        )
      `, { transaction: t });

      console.log('✅ Morning Power Yoga - Feb 5, 2026 at 7:00 AM');
      console.log('✅ HIIT Cardio Blast - Feb 10, 2026 at 6:00 PM');
      console.log('✅ Strength & Conditioning - Feb 15, 2026 at 10:00 AM\n');

      console.log('📝 Adding 3 events for February 2026...\n');

      // Add events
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

      console.log('✅ Valentines Couples Workout - Feb 14, 2026 at 10:00 AM');
      console.log('✅ Nutrition Workshop - Feb 20, 2026 at 6:30 PM');
      console.log('✅ Weekend Warrior Challenge - Feb 28, 2026 at 9:00 AM');
    });

    console.log('\n✨ Done! All February 2026 data has been added to the COURSES table!');
    await sequelize.close();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

addFebruaryCourses();
