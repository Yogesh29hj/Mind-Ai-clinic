const axios = require('axios');

async function test() {
    try {
        const res = await axios.get('http://localhost:5000/api/appointments/test');
        console.log('Result:', res.data);
    } catch (e) {
        console.log('Test failed:', e.response ? e.response.status : e.message);
    }
}

test();
