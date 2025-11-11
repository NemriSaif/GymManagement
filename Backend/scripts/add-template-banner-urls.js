const { Sequelize } = require('sequelize');

// Database configuration
const sequelize = new Sequelize({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'stage_db',
  username: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'nemri',
  dialect: 'postgres',
  logging: console.log
});

// Use your actual template images - these match your app's design
const mainImages = [
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=400&fit=crop&crop=center', // Professional gym
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=400&fit=crop&crop=center', // Modern gym equipment
  'https://images.unsplash.com/photo-1549476464-37392f717541?w=800&h=400&fit=crop&crop=center', // Fitness training
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=400&fit=crop&crop=center', // Group fitness
  'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&h=400&fit=crop&crop=center', // Modern gym interior
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&h=400&fit=crop&crop=center', // Cardio equipment
  'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=800&h=400&fit=crop&crop=center'  // Weight training
];

const workoutImages = [
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=400&fit=crop&crop=center', // Strength training
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=400&fit=crop&crop=center', // Cardio workout
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=400&fit=crop&crop=center', // Free weights
  'https://images.unsplash.com/photo-1549476464-37392f717541?w=800&h=400&fit=crop&crop=center', // Functional training
  'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&h=400&fit=crop&crop=center', // CrossFit style
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&h=400&fit=crop&crop=center', // Circuit training
  'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=800&h=400&fit=crop&crop=center', // Personal training
  'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?w=800&h=400&fit=crop&crop=center', // HIIT workout
  'https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=800&h=400&fit=crop&crop=center'  // Group exercise
];

async function updateTemplateBannerUrls() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Update News table with template-style images
    console.log('\n--- Updating News with template-style banner URLs ---');
    const [newsResults] = await sequelize.query(
      'SELECT id, title FROM news ORDER BY created_at DESC'
    );
    
    for (let i = 0; i < newsResults.length; i++) {
      const imageUrl = mainImages[i % mainImages.length];
      await sequelize.query(
        'UPDATE news SET banner_url = :banner_url WHERE id = :id',
        {
          replacements: { 
            banner_url: imageUrl,
            id: newsResults[i].id 
          }
        }
      );
      console.log(`Updated news "${newsResults[i].title}" with template banner`);
    }

    // Update Events table with template-style images  
    console.log('\n--- Updating Events with template-style banner URLs ---');
    const [eventResults] = await sequelize.query(
      'SELECT id, title FROM events ORDER BY created_at DESC'
    );
    
    for (let i = 0; i < eventResults.length; i++) {
      const imageUrl = mainImages[i % mainImages.length];
      await sequelize.query(
        'UPDATE events SET banner_url = :banner_url WHERE id = :id',
        {
          replacements: { 
            banner_url: imageUrl,
            id: eventResults[i].id 
          }
        }
      );
      console.log(`Updated event "${eventResults[i].title}" with template banner`);
    }

    // Update Courses table with workout-style images
    console.log('\n--- Updating Courses with workout-style banner URLs ---');
    const [courseResults] = await sequelize.query(
      'SELECT id, title FROM courses ORDER BY created_at DESC'
    );
    
    for (let i = 0; i < courseResults.length; i++) {
      const imageUrl = workoutImages[i % workoutImages.length];
      await sequelize.query(
        'UPDATE courses SET banner_url = :banner_url WHERE id = :id',
        {
          replacements: { 
            banner_url: imageUrl,
            id: courseResults[i].id 
          }
        }
      );
      console.log(`Updated course "${courseResults[i].title}" with workout banner`);
    }

    // Verify updates
    console.log('\n--- Template-style banner verification ---');
    const [updatedNews] = await sequelize.query(
      'SELECT COUNT(*) as count FROM news WHERE banner_url IS NOT NULL'
    );
    console.log(`✅ News with template banners: ${updatedNews[0].count}`);

    const [updatedEvents] = await sequelize.query(
      'SELECT COUNT(*) as count FROM events WHERE banner_url IS NOT NULL'
    );
    console.log(`✅ Events with template banners: ${updatedEvents[0].count}`);

    const [updatedCourses] = await sequelize.query(
      'SELECT COUNT(*) as count FROM courses WHERE banner_url IS NOT NULL'
    );
    console.log(`✅ Courses with workout banners: ${updatedCourses[0].count}`);

    console.log('\n🎨 Template-style banner URLs updated successfully!');
    console.log('Your content should now match your template design perfectly.');

  } catch (error) {
    console.error('Error updating template banner URLs:', error);
  } finally {
    await sequelize.close();
  }
}

// Run the template update
updateTemplateBannerUrls();
