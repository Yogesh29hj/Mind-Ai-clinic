const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

// Helper to generate JWT
const generateToken = (user) => {
    return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, {
        expiresIn: '7d',
    });
};

// @route   POST /api/auth/register
// @desc    Register a new user
router.post('/register', async (req, res) => {
    const { full_name, email, password, phone_number, role, practice_name, license_number } = req.body;

    if (!full_name || !email || !password) {
        return res.status(400).json({ message: 'Please provide all required fields' });
    }

    try {
        // Check if user exists
        const userExist = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
        if (userExist.rows.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const password_hash = await bcrypt.hash(password, salt);

        // Create user
        // Using 'password' column as seen in schema check, taking 'role' as 'specialization'
        const newUser = await pool.query(
            'INSERT INTO users (full_name, email, password, phone_number, specialization, practice_name, license_number, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7, NOW()) RETURNING id, full_name, email',
            [full_name, email, password_hash, phone_number, role, practice_name, license_number]
        );

        const token = generateToken(newUser.rows[0]);

        res.status(201).json({
            message: 'User registered successfully',
            user: newUser.rows[0],
            token
        });

    } catch (err) {
        console.error(err.message);
        if (err.column === 'password_hash') {
            // Fallback if column is 'password'
            res.status(500).json({ message: 'Database schema mismatch: password column' });
        } else {
            res.status(500).json({ message: 'Server error', error: err.message });
        }
    }
});

// @route   POST /api/auth/login
// @desc    Login user
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password' });
    }

    try {
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

        if (userResult.rows.length === 0) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const user = userResult.rows[0];

        // Check password
        // DB uses 'password' column for hash
        const dbPassword = user.password;
        if (!dbPassword) {
            return res.status(500).json({ message: 'User record corrupted (no password)' });
        }

        const isMatch = await bcrypt.compare(password, dbPassword);

        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        const token = generateToken(user);

        res.json({
            message: 'Login successful',
            user: {
                id: user.id,
                full_name: user.full_name,
                email: user.email,
                phone_number: user.phone_number,
                role: user.specialization,
                practice_name: user.practice_name,
                license_number: user.license_number
            },
            token
        });

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Server error' });
    }
});

// @route   GET /api/auth/me
// @desc    Get current user
router.get('/me', require('../middleware/authMiddleware'), async (req, res) => {
    try {
        const user = await pool.query('SELECT id, full_name, email, phone_number FROM users WHERE id = $1', [req.user.id]);
        res.json(user.rows[0]);
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
