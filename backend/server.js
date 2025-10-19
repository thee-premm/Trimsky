// backend/server.js
require('dotenv').config(); // .env file se secrets load karne ke liye

const express = require('express');
const cors = require('cors');
const pool = require('./db'); // Database connection file

// --- Route Files ko Import Karna ---
const authRoutes = require('./routes/auth');
const employeeRoutes = require('./routes/employees');
const scheduleRoutes = require('./routes/schedule');
const servicesRoutes = require('./routes/services');
const appointmentsRoutes = require('./routes/appointments');

const app = express();

// --- Middlewares ---
app.use(cors()); // Frontend se request allow karne ke liye
app.use(express.json()); // JSON data ko samajhne ke liye

// --- Database Connection Check ---
pool.query('SELECT NOW()', (err, res) => {
    if (err) {
        console.error('❌ Database connection failed!', err.stack);
    } else {
        console.log('✅ Database connected successfully.');
    }
});

// --- API Routes ---

// 1. Root/Test Route
app.get('/', (req, res) => {
    res.send('Trimskyy Backend is running!');
});

// 2. Auth Routes
app.use('/api/auth', authRoutes);

// 3. Employee Routes
app.use('/api/employees', employeeRoutes);

// 4. Schedule Routes
app.use('/api/schedule', scheduleRoutes);

// 5. Services Routes
app.use('/api/services', servicesRoutes);

// 6. Appointments Routes
app.use('/api/appointments', appointmentsRoutes);


// --- Start the Server ---
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server is running on port ${PORT}`);
});

