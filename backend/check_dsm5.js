require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'dsm5_disorders'", (err, res) => {
    if (err) console.error(err);
    else console.log('DSM5 COLS:', res.rows.map(r => r.column_name).join(', '));
    pool.end();
});
