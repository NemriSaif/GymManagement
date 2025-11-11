const { connectDatabase } = require('./src/config/database');
const Booking = require('./src/modules/bookings/models/Booking');

async function checkBookings() {
  try {
    await connectDatabase();
    const bookings = await Booking.findAll({
      include: [
        {
          association: 'course',
          attributes: ['id', 'title', 'start_time', 'end_time']
        },
        {
          association: 'user',
          attributes: ['id', 'name', 'email']
        }
      ]
    });
    console.log('Total bookings found:', bookings.length);
    bookings.forEach((booking, index) => {
      console.log(`Booking ${index + 1}:`, {
        id: booking.id,
        user_id: booking.user_id,
        course_id: booking.course_id,
        booking_date: booking.booking_date,
        status: booking.status,
        user_name: booking.user?.name,
        course_title: booking.course?.title,
        course_start_time: booking.course?.start_time
      });
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

checkBookings();