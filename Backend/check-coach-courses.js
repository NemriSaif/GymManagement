const { connectDatabase } = require('./src/config/database');
const Course = require('./src/modules/courses/models/Course');

async function checkCoachCourses() {
  try {
    await connectDatabase();

    // Check courses for the coach (Nemri Saif)
    const coachId = 'c90a1c77-9da3-4805-82b1-7d36243ce9bd';

    const courses = await Course.findAll({
      where: { coach_id: coachId },
      limit: 10
    });

    console.log(`Courses for coach ${coachId}:`);
    courses.forEach((course, index) => {
      console.log(`${index + 1}. ID: ${course.id}, Title: ${course.title}, Start: ${course.start_date}`);
    });

    if (courses.length === 0) {
      console.log('No courses found for this coach. Let me check all courses:');

      const allCourses = await Course.findAll({
        limit: 5
      });

      console.log('All courses in database:');
      allCourses.forEach((course, index) => {
        console.log(`${index + 1}. ID: ${course.id}, Title: ${course.title}, Coach: ${course.coach_id}`);
      });
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

checkCoachCourses();