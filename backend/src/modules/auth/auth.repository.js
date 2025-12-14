// src/modules/auth/auth.repository.js
const db = require('../../config/db');

async function findUserByEmail(email) {
  const query = 'SELECT id, email, password_hash, role, created_at, updated_at FROM users WHERE email = $1';
  const values = [email];
  const result = await db.query(query, values);
  return result.rows[0] || null;
}

async function createUser({ email, passwordHash, role = 'customer' }) {
  const query = `
    INSERT INTO users (email, password_hash, role)
    VALUES ($1, $2, $3)
    RETURNING id, email, role, created_at, updated_at
  `;
  const values = [email, passwordHash, role];
  const result = await db.query(query, values);
  return result.rows[0];
}

module.exports = {
  findUserByEmail,
  createUser,
};
