const axios = require('axios');

async function testPost() {
    try {
        console.log('Testing POST /api/appointments...');

        // We assume patient ID 1 exists (or any ID). If not, we might need to fetch patients first.
        // Let's try to get a patient first.
        const patients = await axios.get('http://localhost:5000/api/patients?period=1m'); // Port 5000
        if (patients.data.length === 0) {
            console.log('No patients found to test with.');
            return;
        }

        const patientId = patients.data[0].id;
        console.log(`Using Patient ID: ${patientId}`);

        const payload = {
            patient_id: patientId,
            appointment_date: '2026-02-01',
            appointment_time: '14:30', // 2:30 PM
            reason: 'Test Appointment'
        };

        const res = await axios.post('http://localhost:5000/api/appointments', payload);
        console.log('Success!', res.data);
    } catch (e) {
        if (e.response) {
            console.log(`Failed: ${e.response.status}`);
            console.log(e.response.data);
        } else {
            console.log('Network Error:', e.message);
        }
    }
}

testPost();
