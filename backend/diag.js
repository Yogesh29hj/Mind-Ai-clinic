require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function check() {
    try {
        const res = await pool.query('SELECT table_name FROM information_schema.tables WHERE table_schema = \'public\'');
        console.log('Tables in DB:', res.rows.map(r => r.table_name));

        if (res.rows.some(r => r.table_name === 'appointments')) {
            console.log('Appointments table exists!');
            const count = await pool.query('SELECT COUNT(*) FROM appointments');
            console.log('Total appointments:', count.rows[0].count);
        } else {
            console.log('Appointments table MISSING!');
        }
    } catch (err) {
        console.error('Diagnostic failed:', err.message);
    } finally {
        await pool.end();
    }
}

check();
