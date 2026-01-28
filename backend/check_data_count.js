require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

pool.query("SELECT count(*) FROM patients", (err, res) => {
    if (err) console.error(err);
    else console.log('PATIENT COUNT:', res.rows[0].count);
    pool.query("SELECT id, full_name FROM patients LIMIT 5", (err, res) => {
        if (!err) console.log('SAMPLE PATIENTS:', res.rows);
        pool.end();
    });
});
