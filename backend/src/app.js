const express = require('express');
const cors = require('cors');

const aiRoutes = require('./routes/ai.routes');

const app = express();

// Middleware
app.use(cors({
    origin: process.env.FRONTEND_URL || '*'
}));

app.use(express.json());

// Request logger
app.use((req, res, next) => {
    console.log('Incoming request:', req.method, req.url);
    next();
});

app.post('/test', (req, res) => {
    console.log('TEST API RECEIVED:', req.body);

    res.json({
        success: true,
        message: 'Postman connected successfully',
        receivedData: req.body
    });
});

// Home route
app.get('/', (req, res) => {
    res.send('Hello World! Backend is working.');
});

// AI routes
console.log('AI routes are loading');
app.use('/ai', aiRoutes);

module.exports = app;