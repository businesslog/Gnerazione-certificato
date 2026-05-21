const fetch = require('node-fetch');

async function testApi() {
    try {
        console.log('Testing /api/certificates...');
        const res = await fetch('http://localhost:3000/api/certificates');
        console.log('Status:', res.status);
        const data = await res.json();
        console.log('Response:', JSON.stringify(data, null, 2));
    } catch (err) {
        console.error('Error:', err.message);
    }
}

testApi();
