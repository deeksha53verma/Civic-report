const fetch = require('node-fetch');

async function testAPI() {
  try {
    console.log('🔐 Testing login...');
    
    // Login as demo citizen
    const loginResponse = await fetch('http://localhost:4000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        email: 'demo@citizen.com',
        password: 'demo123'
      })
    });
    
    console.log('Login response status:', loginResponse.status);
    
    if (!loginResponse.ok) {
      const errorText = await loginResponse.text();
      console.error('❌ Login failed:', errorText);
      return;
    }
    
    const loginData = await loginResponse.json();
    console.log('✅ Login successful');
    console.log('User role:', loginData.role);
    console.log('Token received:', loginData.token ? 'Yes' : 'No');
    
    const token = loginData.token;
    
    // Test my-reports endpoint
    console.log('\n📋 Testing my-reports endpoint...');
    
    const reportsResponse = await fetch('http://localhost:4000/api/reports/my-reports', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    console.log('My-reports response status:', reportsResponse.status);
    
    if (!reportsResponse.ok) {
      const errorText = await reportsResponse.text();
      console.error('❌ My-reports failed:', errorText);
      return;
    }
    
    const reportsData = await reportsResponse.json();
    console.log('✅ My-reports successful');
    console.log('Response structure:', Object.keys(reportsData));
    console.log('Data structure:', reportsData.data ? Object.keys(reportsData.data) : 'No data key');
    console.log('Reports array length:', reportsData.data?.reports?.length || 0);
    
    if (reportsData.data?.reports?.length > 0) {
      console.log('\n📄 Reports found:');
      reportsData.data.reports.forEach((report, index) => {
        console.log(`  ${index + 1}. ${report.title || report.category} - Status: ${report.status}`);
        console.log(`     ID: ${report.id}`);
        console.log(`     Description: ${report.description}`);
      });
    } else {
      console.log('❌ No reports found in API response');
    }
    
  } catch (error) {
    console.error('❌ API Test Error:', error.message);
  }
}

testAPI();