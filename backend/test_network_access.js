const http = require('http');

const options = {
    hostname: '192.168.1.12',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json'
    }
};

const req = http.request(options, (res) => {
    console.log(`✅ Server is accessible! Status: ${res.statusCode}`);
    res.on('data', (d) => {
        console.log('Response:', d.toString());
    });
});

req.on('error', (error) => {
    console.error('❌ Cannot reach server:', error.message);
    console.log('\nPossible issues:');
    console.log('1. Backend server is not running');
    console.log('2. Windows Firewall is blocking port 5000');
    console.log('3. Phone and computer are on different WiFi networks');
});

req.write(JSON.stringify({ email: 'test@test.com', password: 'test' }));
req.end();
