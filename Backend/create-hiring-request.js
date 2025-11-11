const axios = require('axios');

async function createHiringRequest() {
  try {
    // Test client credentials
    const clientEmail = 'testclient@gym.com';
    const clientPassword = 'admin123'; // Try admin password

    // Coach ID to hire
    const coachId = 'c90a1c77-9da3-4805-82b1-7d36243ce9bd';

    console.log('Logging in as test client...');

    // First, login as the test client
    const loginResponse = await axios.post('http://localhost:3001/api/auth/login', {
      email: clientEmail,
      password: clientPassword
    });

    if (!loginResponse.data.success) {
      throw new Error('Login failed');
    }

    const token = loginResponse.data.token;
    console.log('Login successful, token received');

    // Now create the hiring request
    console.log('Creating hiring request to coach:', coachId);

    const hireResponse = await axios.post(`http://localhost:3001/api/coaches/hire/${coachId}`, {}, {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    console.log('Hiring request created successfully:', hireResponse.data);

  } catch (error) {
    console.error('Error creating hiring request:', error.response?.data || error.message);
  }
}

createHiringRequest();