require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function checkSchemas() {
    try {
        console.log('--- PATIENTS TABLE ---');
        const pRes = await pool.query("SELECT * FROM patients LIMIT 1");
        console.log(JSON.stringify(Object.keys(pRes.rows[0] || {})));

        console.log('\n--- USERS TABLE ---');
        const uRes = await pool.query("SELECT * FROM users LIMIT 1");
        console.log(JSON.stringify(Object.keys(uRes.rows[0] || {})));
    } catch (err) {
        console.log('Error inspecting tables:', err.message);
    } finally {
        pool.end();
    }
}

checkSchemas();
