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

// Define CourseTemplate model (simplified)
const CourseTemplate = sequelize.define('CourseTemplate', {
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
  category: {
    type: DataTypes.STRING,
    allowNull: false
  },
  banner_url: {
    type: DataTypes.STRING,
    allowNull: true
  },
  capacity: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  duration_minutes: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  coach_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  gender: {
    type: DataTypes.STRING,
    allowNull: false
  },
  is_recurring: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  start_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  is_active: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  tableName: 'course_templates',
  timestamps: true,
  underscored: true
});

// Define CourseInstance model
const CourseInstance = sequelize.define('CourseInstance', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  template_id: {
    type: DataTypes.UUID,
    allowNull: false
  },
  coach_id: {
    type: DataTypes.UUID,
    allowNull: true
  },
  start_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  end_date: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  start_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  end_time: {
    type: DataTypes.TIME,
    allowNull: false
  },
  current_participants: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  status: {
    type: DataTypes.ENUM('scheduled', 'ongoing', 'completed', 'cancelled'),
    defaultValue: 'scheduled'
  }
}, {
  tableName: 'course_instances',
  timestamps: true,
  underscored: true
});

async function addFebruaryCourses() {
  try {
    console.log('🔌 Connecting to database...');
    await sequelize.authenticate();
    console.log('✅ Database connection established.');

    // Get a coach user (we'll use one of the coaches we created earlier)
    const [coaches] = await sequelize.query(`
      SELECT id FROM users WHERE role = 'coach' LIMIT 1
    `);

    if (coaches.length === 0) {
      console.error('❌ No coaches found. Please create a coach first.');
      process.exit(1);
    }

    const coachId = coaches[0].id;
    console.log(`✅ Using coach ID: ${coachId}`);

    // Course data for February 2026
    const coursesData = [
      {
        template: {
          title: 'Morning Power Yoga',
          description: 'Start your day with an energizing yoga session focused on strength and flexibility. Perfect for all levels.',
          category: 'yoga',
          banner_url: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800',
          capacity: 15,
          duration_minutes: 60,
          coach_id: coachId,
          gender: 'mixte',
          is_recurring: false,
          start_time: '07:00:00',
          is_active: true
        },
        instances: [
          {
            start_date: '2026-02-05',
            end_date: '2026-02-05',
            start_time: '07:00:00',
            end_time: '08:00:00'
          }
        ]
      },
      {
        template: {
          title: 'HIIT Cardio Blast',
          description: 'High-intensity interval training designed to burn calories and boost metabolism. Get ready to sweat!',
          category: 'cardio',
          banner_url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=800',
          capacity: 20,
          duration_minutes: 45,
          coach_id: coachId,
          gender: 'mixte',
          is_recurring: false,
          start_time: '18:00:00',
          is_active: true
        },
        instances: [
          {
            start_date: '2026-02-10',
            end_date: '2026-02-10',
            start_time: '18:00:00',
            end_time: '18:45:00'
          }
        ]
      },
      {
        template: {
          title: 'Strength & Conditioning',
          description: 'Build muscle and increase strength with our comprehensive weight training program. Includes proper form guidance.',
          category: 'strength',
          banner_url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800',
          capacity: 12,
          duration_minutes: 75,
          coach_id: coachId,
          gender: 'mixte',
          is_recurring: false,
          start_time: '10:00:00',
          is_active: true
        },
        instances: [
          {
            start_date: '2026-02-15',
            end_date: '2026-02-15',
            start_time: '10:00:00',
            end_time: '11:15:00'
          }
        ]
      }
    ];

    console.log('\n📝 Creating courses...\n');

    for (const courseData of coursesData) {
      // Create template
      const template = await CourseTemplate.create(courseData.template);
      console.log(`✅ Created template: ${template.title}`);

      // Create instances
      for (const instanceData of courseData.instances) {
        const instance = await CourseInstance.create({
          ...instanceData,
          template_id: template.id,
          status: 'scheduled'
        });
        console.log(`   ✅ Created instance for ${instanceData.start_date} at ${instanceData.start_time}`);
      }
    }

    // Display all February 2026 courses
    console.log('\n📋 All February 2026 courses:');
    const [febCourses] = await sequelize.query(`
      SELECT 
        ct.title,
        ct.category,
        ci.start_date,
        ci.start_time,
        ci.end_time,
        u.name as coach_name
      FROM course_instances ci
      JOIN course_templates ct ON ci.template_id = ct.id
      LEFT JOIN users u ON ci.coach_id = u.id
      WHERE ci.start_date >= '2026-02-01' AND ci.start_date < '2026-03-01'
      ORDER BY ci.start_date, ci.start_time
    `);

    console.table(febCourses);

    console.log('\n✨ Done! All February 2026 courses have been added.');
    process.exit(0);

  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error(error);
    process.exit(1);
  }
}

addFebruaryCourses();
