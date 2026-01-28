require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function fixSchema() {
    try {
        console.log('Checking columns in appointments table...');
        const res = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'appointments'
        `);
        const columns = res.rows.map(r => r.column_name);
        console.log('Current columns:', columns);

        if (!columns.includes('appointment_time')) {
            console.log('Adding missing column: appointment_time');
            await pool.query('ALTER TABLE appointments ADD COLUMN appointment_time TIME NOT NULL DEFAULT \'10:00\'');
        }

        if (!columns.includes('appointment_date')) {
            console.log('Adding missing column: appointment_date');
            await pool.query('ALTER TABLE appointments ADD COLUMN appointment_date DATE NOT NULL DEFAULT CURRENT_DATE');
        }

        console.log('Schema fixed successfully!');
    } catch (err) {
        console.error('Fix failed:', err.message);
    } finally {
        await pool.end();
    }
}

fixSchema();
