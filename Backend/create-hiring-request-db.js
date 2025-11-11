const { connectDatabase } = require('./src/config/database');
const CoachRequest = require('./src/modules/coaches/models/CoachRequest');

async function createHiringRequest() {
  try {
    await connectDatabase();

    const clientId = '6f69f123-b784-4125-b7a1-25c87854d4bc'; // Test Client
    const coachId = 'c90a1c77-9da3-4805-82b1-7d36243ce9bd'; // Coach

    console.log('Creating hiring request...');
    console.log('Client ID:', clientId);
    console.log('Coach ID:', coachId);

    const request = await CoachRequest.create({
      id: require('uuid').v4(),
      client_id: clientId,
      coach_id: coachId,
      status: 'pending',
      message: 'Test hiring request from mobile app'
    });

    console.log('Hiring request created successfully!');
    console.log('Request ID:', request.id);
    console.log('Status:', request.status);

  } catch (error) {
    console.error('Error creating hiring request:', error);
  } finally {
    process.exit();
  }
}

createHiringRequest();