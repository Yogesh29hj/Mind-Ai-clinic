require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function checkPatientsFormat() {
    try {
        const res = await pool.query("SELECT * FROM patients LIMIT 1");
        console.log('PATIENT_COLUMNS_START');
        console.log(JSON.stringify(Object.keys(res.rows[0] || {})));
        console.log('PATIENT_COLUMNS_END');
    } catch (err) {
        const colsRes = await pool.query(`
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_name = 'patients'
        `);
        console.log('PATIENT_COLUMNS_START');
        console.log(JSON.stringify(colsRes.rows.map(r => r.column_name)));
        console.log('PATIENT_COLUMNS_END');
    } finally {
        pool.end();
    }
}

checkPatientsFormat();
