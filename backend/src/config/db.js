const { Pool } = require('pg');
const config = require('./env');

const pool = process.env.DATABASE_URL
  ? new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: { rejectUnauthorized: false },
    })
  : new Pool({
      connectionString: config.db.url,
    });

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
