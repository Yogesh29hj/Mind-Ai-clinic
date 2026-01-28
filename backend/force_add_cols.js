require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function forceAdd() {
    try {
        console.log('Forcing column additions...');

        try {
            await pool.query('ALTER TABLE appointments ADD COLUMN appointment_date DATE DEFAULT CURRENT_DATE');
            console.log('Added appointment_date');
        } catch (e) { console.log('appointment_date error (likely exists):', e.message); }

        try {
            await pool.query('ALTER TABLE appointments ADD COLUMN appointment_time TIME DEFAULT \'10:00\'');
            console.log('Added appointment_time');
        } catch (e) { console.log('appointment_time error (likely exists):', e.message); }

        try {
            await pool.query('ALTER TABLE appointments ADD COLUMN reason TEXT');
            console.log('Added reason');
        } catch (e) { console.log('reason error (likely exists):', e.message); }

        const res = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'appointments'");
        console.log('ALL COLUMNS:', res.rows.map(r => r.column_name));

    } catch (err) {
        console.error('Fatal:', err);
    } finally {
        await pool.end();
    }
}

forceAdd();
