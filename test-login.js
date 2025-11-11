// Quick test script to check available users and test login

async function testLogin() {
  const baseURL = 'http://192.168.1.184:3001/api';
  
  console.log('Testing API connection...');
  
  // Test accounts from logs
  const testAccounts = [
    { email: 'itsmedragonin2017@gmail.com', role: 'coach', passwords: ['password123', 'Password123', 'admin123'] },
    { email: 'saifnemri2k21@gmail.com', role: 'client', passwords: ['password123', 'Password123', 'admin123'] }
  ];
  
  for (const account of testAccounts) {
    console.log(`\n=== Testing ${account.role}: ${account.email} ===`);
    
    for (const password of account.passwords) {
      try {
        console.log(`Trying password: ${password}`);
        const response = await fetch(`${baseURL}/auth/login`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email: account.email,
            password: password
          })
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
          console.log(`✅ SUCCESS! ${account.email} - Password: ${password}`);
          console.log(`Role: ${data.user.role}`);
          console.log(`Token: ${data.token.substring(0, 20)}...`);
          break; // Continue to next account
        } else {
          console.log(`❌ Failed with password: ${password}`);
          console.log(`   Error: ${data.message || 'Unknown error'}`);
        }
      } catch (error) {
        console.log(`❌ Failed with password: ${password}`);
        console.log(`   Network Error: ${error.message}`);
      }
    }
  }
  
  console.log('\n❌ No working credentials found');
}

testLogin().catch(console.error);
