const { Sequelize } = require('sequelize');
const path = require('path');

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

// Image URLs - these will be served from your assets
const mainImages = [
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1549476464-37392f717541?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=800&h=400&fit=crop'
];

const workoutImages = [
  'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1549476464-37392f717541?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1605296867304-46d5465a13f1?w=800&h=400&fit=crop',
  'https://images.unsplash.com/photo-1599058917212-d750089bc07e?w=800&h=400&fit=crop'
];

async function updateBannerUrls() {
  try {
    await sequelize.authenticate();
    console.log('Database connected successfully.');

    // Update News table
    console.log('\n--- Updating News banner URLs ---');
    const [newsResults] = await sequelize.query(
      'SELECT id FROM news ORDER BY created_at DESC'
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
      console.log(`Updated news ID ${newsResults[i].id} with banner: ${imageUrl}`);
    }

    // Update Events table
    console.log('\n--- Updating Events banner URLs ---');
    const [eventResults] = await sequelize.query(
      'SELECT id FROM events ORDER BY created_at DESC'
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
      console.log(`Updated event ID ${eventResults[i].id} with banner: ${imageUrl}`);
    }

    // Update Courses table (using workout images)
    console.log('\n--- Updating Courses banner URLs ---');
    const [courseResults] = await sequelize.query(
      'SELECT id FROM courses ORDER BY created_at DESC'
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
      console.log(`Updated course ID ${courseResults[i].id} with banner: ${imageUrl}`);
    }

    // Verify updates
    console.log('\n--- Verification ---');
    const [updatedNews] = await sequelize.query(
      'SELECT id, title, banner_url FROM news WHERE banner_url IS NOT NULL'
    );
    console.log(`News with banners: ${updatedNews.length}`);

    const [updatedEvents] = await sequelize.query(
      'SELECT id, title, banner_url FROM events WHERE banner_url IS NOT NULL'
    );
    console.log(`Events with banners: ${updatedEvents.length}`);

    const [updatedCourses] = await sequelize.query(
      'SELECT id, title, banner_url FROM courses WHERE banner_url IS NOT NULL'
    );
    console.log(`Courses with banners: ${updatedCourses.length}`);

    console.log('\n✅ Banner URLs updated successfully!');

  } catch (error) {
    console.error('Error updating banner URLs:', error);
  } finally {
    await sequelize.close();
  }
}

// Run the update
updateBannerUrls();
