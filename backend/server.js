require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();
const port = process.env.PORT || 5000;

// Middleware
app.use(express.json());
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));

// Database Connection
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false // Required for some hosted postgres instances usually, safer to enable if certificates are proper but often needed for quick usage
    }
});

// Test DB Connection
pool.connect((err, client, release) => {
    if (err) {
        return console.error('Error acquiring client', err.stack);
    }
    console.log('Connected to PostgreSQL Database successfully');
    release();
});

// Basic Route
app.get('/', (req, res) => {
    res.json({ message: 'Welcome to DynaCare API', status: 'Running', env: process.env.NODE_ENV });
});

// Ping
app.get('/ping', (req, res) => res.json({ message: 'pong' }));

// Health Check
app.get('/health', async (req, res) => {
    try {
        const result = await pool.query('SELECT NOW()');
        res.json({ status: 'OK', db_time: result.rows[0].now });
    } catch (err) {
        console.error(err);
        res.status(500).json({ status: 'Error', error: err.message });
    }
});

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/ai', require('./routes/aiRoutes'));
app.use('/api/patients', require('./routes/patientRoutes'));
app.use('/api/appointments', require('./routes/appointmentRoutes'));
app.use('/api/dsm5', require('./routes/dsm5Routes'));
app.use('/api/speech', require('./routes/speechRoutes'));

app.listen(port, () => {
    console.log(`Server running on port ${port}`);
});
