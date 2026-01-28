require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function fixSchemaReal() {
    try {
        console.log('Connecting to DB...');

        // Check columns
        const res = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'appointments'
        `);

        const existingColumns = res.rows.map(r => r.column_name);
        console.log('Existing columns:', existingColumns);

        // Add appointment_time if missing
        if (!existingColumns.includes('appointment_time')) {
            console.log('Adding appointment_time column...');
            await pool.query('ALTER TABLE appointments ADD COLUMN appointment_time TIME DEFAULT \'10:00\'');
        } else {
            console.log('appointment_time column already exists.');
        }

        // Add appointment_date if missing
        if (!existingColumns.includes('appointment_date')) {
            console.log('Adding appointment_date column...');
            await pool.query('ALTER TABLE appointments ADD COLUMN appointment_date DATE DEFAULT CURRENT_DATE');
        } else {
            console.log('appointment_date column already exists.');
        }

        console.log('Schema verification complete.');

    } catch (err) {
        console.error('Schema fix failed:', err);
    } finally {
        await pool.end();
    }
}

fixSchemaReal();
