const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "http://localhost:3000",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'client/build')));

// Import AI agent and appliance manager
const AIAgent = require('./backend/ai-agent');
const ApplianceManager = require('./backend/appliance-manager');
const SensorSimulator = require('./backend/sensor-simulator');

// Initialize components
const sensorSimulator = new SensorSimulator();
const applianceManager = new ApplianceManager(io);
const aiAgent = new AIAgent(applianceManager, sensorSimulator);

// API Routes
app.get('/api/status', (req, res) => {
    res.json({
        appliances: applianceManager.getStatus(),
        sensors: sensorSimulator.getCurrentData(),
        aiDecision: aiAgent.getLastDecision()
    });
});

app.post('/api/adjust-environment', (req, res) => {
    const {
        outsideTemp,
        insideTemp,
        humidity,
        timeOfDay
    } = req.body;
    sensorSimulator.updateEnvironment(outsideTemp, insideTemp, humidity, timeOfDay);
    aiAgent.makeDecision();
    res.json({
        success: true
    });
});

app.post('/api/set-appliance', (req, res) => {
    const {
        appliance,
        settings
    } = req.body;
    applianceManager.setAppliance(appliance, settings);
    res.json({
        success: true
    });
});

app.get('/api/history', (req, res) => {
    res.json(aiAgent.getDecisionHistory());
});

// Serve React app
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client/build', 'index.html'));
});

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log('Client connected');

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

// Start simulation
setInterval(() => {
    sensorSimulator.updateTime();
    aiAgent.makeDecision();
}, 5000); // Update every 5 seconds

const PORT = process.env.PORT || 8081;
server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
