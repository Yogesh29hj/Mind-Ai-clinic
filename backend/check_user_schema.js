require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function checkUserSchema() {
    try {
        const res = await pool.query(`
            SELECT column_name, is_nullable, data_type
            FROM information_schema.columns 
            WHERE table_name = 'users'
        `);
        console.log('Users Table Columns:');
        res.rows.forEach(r => console.log(`${r.column_name} (${r.data_type}) - Nullable: ${r.is_nullable}`));
    } catch (err) {
        console.error(err);
    } finally {
        await pool.end();
    }
}

checkUserSchema();
