const axios = require('axios');

async function test() {
    try {
        // Try health check first
        const health = await axios.get('http://localhost:5000/health');
        console.log('Health:', health.data);

        // Note: I can't easily test protected routes without a login token
        // But I can check if the route exists (should get 401 if it's there but no token)
        const res = await axios.get('http://localhost:5000/api/appointments').catch(e => e.response);
        console.log('Appointments Route Response Status:', res.status);
    } catch (e) {
        console.error('Test failed:', e.message);
    }
}

test();
