// src/modules/products/products.repository.js
const db = require('../../config/db');

async function findAll({ limit = 20, offset = 0 }) {
  const query = `
    SELECT id, name, slug, description, price, stock, image_url, is_active, created_at, updated_at
    FROM products
    WHERE is_active = TRUE
    ORDER BY created_at DESC
    LIMIT $1 OFFSET $2
  `;
  const values = [limit, offset];
  const result = await db.query(query, values);
  return result.rows;
}

async function countAll() {
  const query = 'SELECT COUNT(*)::int AS total FROM products WHERE is_active = TRUE';
  const result = await db.query(query);
  return result.rows[0].total;
}

async function findById(id) {
  const query = `
    SELECT id, name, slug, description, price, stock, image_url, is_active, created_at, updated_at
    FROM products
    WHERE id = $1 AND is_active = TRUE
  `;
  const values = [id];
  const result = await db.query(query, values);
  return result.rows[0] || null;
}

async function createProduct({ name, slug, description, price, stock, imageUrl }) {
  const query = `
    INSERT INTO products (name, slug, description, price, stock, image_url)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING id, name, slug, description, price, stock, image_url, is_active, created_at, updated_at
  `;
  const values = [name, slug, description, price, stock, imageUrl];
  const result = await db.query(query, values);
  return result.rows[0];
}

// 🔹 actualizar un producto
async function updateProduct(id, { name, slug, description, price, stock, imageUrl, isActive }) {
  const query = `
    UPDATE products
    SET
      name = COALESCE($2, name),
      slug = COALESCE($3, slug),
      description = COALESCE($4, description),
      price = COALESCE($5, price),
      stock = COALESCE($6, stock),
      image_url = COALESCE($7, image_url),
      is_active = COALESCE($8, is_active),
      updated_at = NOW()
    WHERE id = $1
    RETURNING id, name, slug, description, price, stock, image_url, is_active, created_at, updated_at
  `;

  const values = [id, name, slug, description, price, stock, imageUrl, isActive];
  const result = await db.query(query, values);
  return result.rows[0] || null;
}

// 🔹 borrado lógico: marcar is_active = FALSE
async function softDeleteProduct(id) {
  const query = `
    UPDATE products
    SET is_active = FALSE, updated_at = NOW()
    WHERE id = $1
    RETURNING id
  `;
  const values = [id];
  const result = await db.query(query, values);
  return result.rows[0] || null;
}

module.exports = {
  findAll,
  countAll,
  findById,
  createProduct,
  updateProduct,
  softDeleteProduct,
};
