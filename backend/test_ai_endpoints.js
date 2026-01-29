require('dotenv').config();
const axios = require('axios');

const BASE_URL = 'http://103.142.175.170:5501/api';

async function testAIEndpoints() {
    console.log('🧪 Testing AI Endpoints...\n');

    // Test 1: Summarize endpoint
    console.log('1️⃣ Testing /ai/summarize endpoint...');
    try {
        const summaryResponse = await axios.post(`${BASE_URL}/ai/summarize`, {
            notes: 'Patient reports feeling anxious and having trouble sleeping for the past two weeks. Mentions work-related stress and difficulty concentrating.'
        }, {
            timeout: 30000 // 30 second timeout
        });

        console.log('✅ Summarize endpoint working!');
        console.log('Response:', summaryResponse.data.summary.substring(0, 100) + '...\n');
    } catch (error) {
        console.error('❌ Summarize endpoint failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else if (error.request) {
            console.error('No response received. Server might be down or unreachable.');
        } else {
            console.error('Error:', error.message);
        }
        console.log('');
    }

    // Test 2: DSM Insight endpoint
    console.log('2️⃣ Testing /ai/dsm-insight endpoint...');
    try {
        const dsmResponse = await axios.post(`${BASE_URL}/ai/dsm-insight`, {
            symptoms: 'Patient exhibits persistent sadness, loss of interest in activities, changes in appetite, and difficulty sleeping for over two weeks.'
        }, {
            timeout: 30000
        });

        console.log('✅ DSM Insight endpoint working!');
        console.log('Response:', JSON.stringify(dsmResponse.data, null, 2).substring(0, 200) + '...\n');
    } catch (error) {
        console.error('❌ DSM Insight endpoint failed:');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else if (error.request) {
            console.error('No response received. Server might be down or unreachable.');
        } else {
            console.error('Error:', error.message);
        }
        console.log('');
    }

    console.log('🏁 Test completed!');
}

testAIEndpoints();
