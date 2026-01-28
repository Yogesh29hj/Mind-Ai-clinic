require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
});

async function inspectSchema() {
    try {
        // Get all table names
        const tablesRes = await pool.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
        const tables = tablesRes.rows.map(r => r.table_name);
        console.log('ALL TABLES:', tables);

        // Get columns for key tables
        const keyTables = ['users', 'patients', 'appointments', 'clinical_notes', 'dsm5_disorders'];

        for (const table of keyTables) {
            if (tables.includes(table)) {
                const colsRes = await pool.query(`
                SELECT column_name, data_type, is_nullable
                FROM information_schema.columns 
                WHERE table_name = '${table}'
            `);
                console.log(`\n--- SCHEMA: ${table} ---`);
                colsRes.rows.forEach(c => console.log(`${c.column_name} (${c.data_type})`));
            }
        }

    } catch (err) {
        console.error(err);
    } finally {
        pool.end();
    }
}

inspectSchema();
