const axios = require('axios');

async function testAppointments() {
    try {
        console.log('Testing GET /api/appointments...');
        // Note: this will fail with 401 if no auth token is provided, verifying the route exists and is protected
        // If it returns 500, then the DB query is likely failing (schema issue)
        // We can't easily get a valid token here without login credentials, but the status code tells us a lot.

        await axios.get('http://localhost:5000/api/appointments');
        console.log('Success (Unexpected, should be 401/403)');
    } catch (e) {
        if (e.response) {
            console.log(`Response Status: ${e.response.status}`);
            console.log(`Response Data:`, e.response.data);

            // If status is 401/403, it means the server is running and route is reachable (Auth middleware caught it)
            // If status is 500, the server crashed (likely DB error)
            // If status is 404, the route doesn't exist
        } else {
            console.log('Network Error:', e.message);
        }
    }
}

testAppointments();
