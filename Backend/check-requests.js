const { connectDatabase } = require('./src/config/database');
const { defineAssociations } = require('./src/database/associations');
const CoachRequest = require('./src/modules/coaches/models/CoachRequest');

async function checkRequests() {
  try {
    await connectDatabase();
    // Define associations
    defineAssociations();

    const requests = await CoachRequest.findAll({
      include: [
        { association: 'client', attributes: ['id', 'name', 'email'] },
        { association: 'coach', attributes: ['id', 'name', 'email'] }
      ]
    });
    console.log('Total requests found:', requests.length);
    requests.forEach((req, index) => {
      console.log(`Request ${index + 1}:`, {
        id: req.id,
        client_id: req.client_id,
        coach_id: req.coach_id,
        status: req.status,
        client_name: req.client?.name,
        coach_name: req.coach?.name
      });
    });
  } catch (error) {
    console.error('Error:', error);
  } finally {
    process.exit();
  }
}

checkRequests();