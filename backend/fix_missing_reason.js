require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function fixReasonColumn() {
    try {
        console.log('Checking for "reason" column in appointments table...');

        const res = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'appointments' AND column_name = 'reason'
        `);

        if (res.rows.length === 0) {
            console.log('"reason" column is MISSING. Adding it now...');
            await pool.query('ALTER TABLE appointments ADD COLUMN reason TEXT');
            console.log('Successfully added "reason" column.');
        } else {
            console.log('"reason" column already exists.');
        }

    } catch (err) {
        console.error('Fix failed:', err.message);
    } finally {
        await pool.end();
    }
}

fixReasonColumn();
