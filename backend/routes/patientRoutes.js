const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const authMiddleware = require('../middleware/authMiddleware');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

// @route   GET /api/patients
// @desc    Get all patients (for list/search)
router.get('/', authMiddleware, async (req, res) => {
    const { period } = req.query;
    let query = 'SELECT id, full_name, dob, email, phone, gender, created_at FROM patients';
    const params = [];

    if (period) {
        let interval = '1 month';
        if (period === '1d') interval = '1 day';
        else if (period === '1w') interval = '1 week';
        else if (period === '1m') interval = '1 month';
        else if (period === '6m') interval = '6 months';

        query += ' WHERE created_at >= NOW() - INTERVAL \'' + interval + '\'';
    }

    query += ' ORDER BY full_name ASC';

    try {
        const patients = await pool.query(query, params);
        res.json(patients.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   POST /api/patients
// @desc    Create a new patient
router.post('/', authMiddleware, async (req, res) => {
    const { full_name, dob, gender, email, phone, address, insurance_provider, insurance_id } = req.body;
    try {
        const newPatient = await pool.query(
            'INSERT INTO patients (full_name, dob, gender, email, phone, address, insurance_provider, insurance_id, status, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW()) RETURNING *',
            [full_name, dob || null, gender, email, phone, address, insurance_provider, insurance_id, 'Active']
        );
        res.json(newPatient.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/patients/:id
// @desc    Get single patient profile
router.get('/:id', authMiddleware, async (req, res) => {
    const { id } = req.params;

    // Check if ID is a valid integer
    if (isNaN(parseInt(id))) {
        return res.status(400).json({ message: 'Invalid patient ID' });
    }

    try {
        const patient = await pool.query('SELECT * FROM patients WHERE id = $1', [id]);

        if (patient.rows.length === 0) {
            return res.status(404).json({ message: 'Patient not found' });
        }

        res.json(patient.rows[0]);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
