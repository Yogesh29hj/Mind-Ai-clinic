const express = require('express');
const router = express.Router();
const { Pool } = require('pg');
const authMiddleware = require('../middleware/authMiddleware');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

// @route   GET /api/dsm5/search
// @desc    Search DSM-5 disorders
router.get('/search', authMiddleware, async (req, res) => {
    const { q, category } = req.query;

    try {
        let queryText = 'SELECT * FROM dsm5_disorders WHERE 1=1';
        const params = [];

        if (q) {
            params.push(`%${q}%`);
            queryText += ` AND (name ILIKE $${params.length} OR code ILIKE $${params.length} OR key_symptoms ILIKE $${params.length})`;
        }

        if (category) {
            params.push(category);
            queryText += ` AND category = $${params.length}`;
        }

        queryText += ' LIMIT 50';

        const result = await pool.query(queryText, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/dsm5/categories
// @desc    Get all categories
router.get('/categories', authMiddleware, async (req, res) => {
    try {
        const result = await pool.query('SELECT DISTINCT category FROM dsm5_disorders ORDER BY category ASC');
        res.json(result.rows.map(r => r.category));
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
