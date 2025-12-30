
const http = require('http');

const data = JSON.stringify({
    name: "Debug Service",
    category: "Test",
    compatible_models: ["Model A", "Model B"],
    years: "2024",
    price: 100
});

const options = {
    hostname: 'localhost',
    port: 3000,
    path: '/api/services',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    res.on('data', (d) => {
        process.stdout.write(d);
    });
});

req.on('error', (error) => {
    console.error(error);
});

req.write(data);
req.end();
