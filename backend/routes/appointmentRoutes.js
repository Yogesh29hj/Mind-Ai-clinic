const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const authMiddleware = require('../middleware/authMiddleware');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

// Initialize table if not exists (Simple approach for demo)
const initTable = async () => {
    const createTableQuery = `
        CREATE TABLE IF NOT EXISTS appointments (
            id SERIAL PRIMARY KEY,
            patient_id INTEGER REFERENCES patients(id) ON DELETE CASCADE,
            appointment_date DATE NOT NULL,
            appointment_time TIME NOT NULL,
            reason TEXT,
            status VARCHAR(20) DEFAULT 'Scheduled',
            created_at TIMESTAMP DEFAULT NOW()
        );
    `;
    try {
        await pool.query(createTableQuery);
    } catch (err) {
        console.error('Error creating appointments table:', err.message);
    }
};
initTable();

// @route   GET /api/appointments/test
// @desc    Test route
router.get('/test', (req, res) => {
    res.json({ message: 'Appointments route is working!' });
});

// @route   GET /api/appointments/stats
// @desc    Get appointment statistics
router.get('/stats', authMiddleware, async (req, res) => {
    try {
        const todayQuery = "SELECT COUNT(*) FROM appointments WHERE appointment_date = CURRENT_DATE";
        const weekQuery = "SELECT COUNT(*) FROM appointments WHERE appointment_date >= CURRENT_DATE AND appointment_date <= CURRENT_DATE + INTERVAL '7 days'";
        const monthQuery = "SELECT COUNT(*) FROM appointments WHERE appointment_date >= CURRENT_DATE AND appointment_date <= CURRENT_DATE + INTERVAL '1 month'";
        const pendingQuery = "SELECT COUNT(*) FROM appointments WHERE status = 'Scheduled'";

        const [today, week, month, pending] = await Promise.all([
            pool.query(todayQuery),
            pool.query(weekQuery),
            pool.query(monthQuery),
            pool.query(pendingQuery)
        ]);

        res.json({
            today: parseInt(today.rows[0].count),
            week: parseInt(week.rows[0].count),
            month: parseInt(month.rows[0].count),
            pending: parseInt(pending.rows[0].count)
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/appointments
// @desc    Get all appointments
router.get('/', authMiddleware, async (req, res) => {
    try {
        const query = `
            SELECT a.*, p.full_name as patient_name 
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            ORDER BY a.appointment_date ASC, a.appointment_time ASC
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/appointments/today
// @desc    Get today's appointments
router.get('/today', authMiddleware, async (req, res) => {
    try {
        const query = `
            SELECT a.*, p.full_name as patient_name 
            FROM appointments a
            JOIN patients p ON a.patient_id = p.id
            WHERE a.appointment_date = CURRENT_DATE
            ORDER BY a.appointment_time ASC
        `;
        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/appointments
// @desc    Create a new appointment
router.post('/', authMiddleware, async (req, res) => {
    const { patient_id, appointment_date, appointment_time, reason } = req.body;
    try {
        const query = `
            INSERT INTO appointments (patient_id, appointment_date, appointment_time, reason)
            VALUES ($1, $2, $3, $4)
            RETURNING *
        `;
        const result = await pool.query(query, [patient_id, appointment_date, appointment_time, reason]);
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
