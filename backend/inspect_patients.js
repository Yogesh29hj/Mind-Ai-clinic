require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function inspectPatients() {
    try {
        const res = await pool.query(`
            SELECT column_name, data_type 
            FROM information_schema.columns 
            WHERE table_name = 'medical_history'
            ORDER BY ordinal_position
        `);
        const fs = require('fs');
        fs.writeFileSync('medical_history_schema.json', JSON.stringify(res.rows, null, 2));
        console.log('Schema written to medical_history_schema.json');
    } catch (err) {
        console.error('Error:', err.message);
    } finally {
        pool.end();
    }
}

inspectPatients();
