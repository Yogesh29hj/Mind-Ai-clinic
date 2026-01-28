require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function testSelect() {
    try {
        console.log('Testing SELECT...');
        const res = await pool.query('SELECT id, appointment_date, appointment_time, reason FROM appointments LIMIT 1');
        console.log('Select success. Rows:', res.rows);
    } catch (err) {
        console.error('Select failed:', err.message);
    } finally {
        await pool.end();
    }
}

testSelect();
