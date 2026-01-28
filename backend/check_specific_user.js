require('dotenv').config();
const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } });

const email = 'xyz@gmail.com';

pool.query("SELECT * FROM users WHERE email = $1", [email], (err, res) => {
    if (err) console.error(err);
    else {
        if (res.rows.length > 0) {
            console.log('User found:', res.rows[0].email, res.rows[0].id);
        } else {
            console.log('User NOT found:', email);
        }
    }
    pool.end();
});
