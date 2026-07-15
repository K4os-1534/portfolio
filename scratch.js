const { Pool } = require('pg');
const pool = new Pool({ connectionString: process.env.DATABASE_URI || "postgresql://postgres:ismail153417@129.146.137.185:5432/cybersec_portfolio" });
pool.query('SELECT * FROM media ORDER BY created_at DESC LIMIT 2').then(res => {
  console.log(JSON.stringify(res.rows, null, 2));
  pool.end();
});
