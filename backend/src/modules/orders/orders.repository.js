// src/modules/orders/orders.repository.js
const db = require('../../config/db');

async function createOrder({ userId, totalAmount, status = 'pending' }) {
  const query = `
    INSERT INTO orders (user_id, total_amount, status)
    VALUES ($1, $2, $3)
    RETURNING id, user_id, total_amount, status, created_at, updated_at
  `;
  const values = [userId, totalAmount, status];
  const result = await db.query(query, values);
  return result.rows[0];
}

async function createOrderItems(orderId, items) {
  const query = `
    INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING id, order_id, product_id, quantity, unit_price, subtotal
  `;

  const createdItems = [];

  for (const item of items) {
    const values = [
      orderId,
      item.productId,
      item.quantity,
      item.unitPrice,
      item.subtotal,
    ];
    const result = await db.query(query, values);
    createdItems.push(result.rows[0]);
  }

  return createdItems;
}

async function getOrderById(id) {
  const orderQuery = `
    SELECT id, user_id, total_amount, status, created_at, updated_at
    FROM orders
    WHERE id = $1
  `;
  const itemsQuery = `
    SELECT id, order_id, product_id, quantity, unit_price, subtotal
    FROM order_items
    WHERE order_id = $1
  `;
  const values = [id];

  const [orderResult, itemsResult] = await Promise.all([
    db.query(orderQuery, values),
    db.query(itemsQuery, values),
  ]);

  if (orderResult.rows.length === 0) return null;

  return {
    ...orderResult.rows[0],
    items: itemsResult.rows,
  };
}

// 🔹 NUEVO: obtener todos los pedidos de un usuario (sin items)
async function getOrdersByUser(userId) {
  const query = `
    SELECT id, user_id, total_amount, status, created_at, updated_at
    FROM orders
    WHERE user_id = $1
    ORDER BY created_at DESC
  `;
  const values = [userId];
  const result = await db.query(query, values);
  return result.rows;
}

// 🔹 NUEVO: obtener items por conjunto de pedidos
async function getItemsByOrderIds(orderIds) {
  if (!orderIds || orderIds.length === 0) return [];

  const placeholders = orderIds.map((_, idx) => `$${idx + 1}`).join(', ');
  const query = `
    SELECT id, order_id, product_id, quantity, unit_price, subtotal
    FROM order_items
    WHERE order_id IN (${placeholders})
  `;
  const result = await db.query(query, orderIds);
  return result.rows;
}

module.exports = {
  createOrder,
  createOrderItems,
  getOrderById,
  getOrdersByUser,
  getItemsByOrderIds,
};
