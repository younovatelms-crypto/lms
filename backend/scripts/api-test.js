const axios = require('axios');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const BASE = 'http://localhost:' + (process.env.PORT || 8080);

async function test() {
  console.log('Logging in as trainee@younovate.in...');
  try {
    const login = await axios.post(BASE + '/api/auth/login', {
      email: 'trainee@younovate.in',
      password: 'TestTrainee@999'
    });
    const token = login.data.accessToken;
    const headers = { Authorization: 'Bearer ' + token };
    
    console.log('Login success!');
    
    // Test workshop-batches
    console.log('\n=== GET /api/trainee/workshop-batches ===');
    const batches = await axios.get(BASE + '/api/trainee/workshop-batches', { headers });
    console.log('Batches count:', batches.data.batches.length);
    batches.data.batches.forEach(b => console.log('  ' + b.batchName + ' | workshop: ' + (b.workshopId?.title || 'N/A')));
    
    // Test workshop-sessions
    console.log('\n=== GET /api/trainee/workshop-sessions ===');
    const sessions = await axios.get(BASE + '/api/trainee/workshop-sessions', { headers });
    console.log('Sessions count:', sessions.data.sessions.length);
    sessions.data.sessions.forEach(s => console.log('  ' + s._id + ' | ' + s.title + ' | status: ' + s.status + ' | canJoin: ' + s.canJoin));
    
    // Test dashboard
    console.log('\n=== GET /api/trainee/dashboard ===');
    const dash = await axios.get(BASE + '/api/trainee/dashboard', { headers });
    console.log('myWorkshopBatches:', dash.data.myWorkshopBatches?.length || 0);
    console.log('workshopUpcomingSessions:', dash.data.workshopUpcomingSessions?.length || 0);
    console.log('workshopLiveSessions:', dash.data.workshopLiveSessions?.length || 0);
    
    if (dash.data.workshopUpcomingSessions) {
      dash.data.workshopUpcomingSessions.forEach(s => console.log('  Upcoming: ' + s.title + ' | status: ' + s.status + ' | scheduledAt: ' + s.scheduledAt));
    }
    if (dash.data.workshopLiveSessions) {
      dash.data.workshopLiveSessions.forEach(s => console.log('  Live: ' + s.title));
    }
    
  } catch(err) {
    console.error('ERROR:', err.response ? err.response.data : err.message);
  }
}
test().catch(e => console.error(e));
