// src/modules/orders/orders.service.js
const db = require('../../config/db');
const ordersRepository = require('./orders.repository');

function createError(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}

/**
 * payload esperado:
 * {
 *   items: [
 *     { productId: 1, quantity: 2 },
 *     { productId: 3, quantity: 1 }
 *   ]
 * }
 */
async function createOrderForUser(userId, payload) {
  if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) {
    throw createError('El pedido debe tener al menos un ítem', 400);
  }

  const productIds = payload.items.map((it) => it.productId);

  const placeholders = productIds.map((_, idx) => `$${idx + 1}`).join(', ');
  const query = `
    SELECT id, name, price, stock
    FROM products
    WHERE id IN (${placeholders}) AND is_active = TRUE
  `;
  const result = await db.query(query, productIds);
  const productsMap = new Map(result.rows.map((p) => [p.id, p]));

  const orderItems = [];
  let totalAmount = 0;

  for (const item of payload.items) {
    const product = productsMap.get(item.productId);
    const quantity = Number(item.quantity) || 0;

    if (!product) {
      throw createError(`Producto ${item.productId} no encontrado`, 400);
    }
    if (quantity <= 0) {
      throw createError(`Cantidad inválida para producto ${product.id}`, 400);
    }
    if (product.stock < quantity) {
      throw createError(
        `Stock insuficiente para producto ${product.id} (${product.name})`,
        400
      );
    }

    const unitPrice = Number(product.price);
    const subtotal = unitPrice * quantity;

    totalAmount += subtotal;

    orderItems.push({
      productId: product.id,
      quantity,
      unitPrice,
      subtotal,
    });
  }

  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');

    const order = await ordersRepository.createOrder({
      userId,
      totalAmount,
      status: 'pending',
    });

    const itemsWithOrder = [];
    const insertItemQuery = `
      INSERT INTO order_items (order_id, product_id, quantity, unit_price, subtotal)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, order_id, product_id, quantity, unit_price, subtotal
    `;

    for (const item of orderItems) {
      const values = [
        order.id,
        item.productId,
        item.quantity,
        item.unitPrice,
        item.subtotal,
      ];
      const res = await client.query(insertItemQuery, values);
      itemsWithOrder.push(res.rows[0]);

      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.productId]
      );
    }

    await client.query('COMMIT');

    return {
      ...order,
      items: itemsWithOrder,
    };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

async function getOrder(id) {
  const order = await ordersRepository.getOrderById(id);
  if (!order) {
    throw createError('Pedido no encontrado', 404);
  }
  return order;
}

// 🔹 NUEVO: listar pedidos del usuario logueado
async function getOrdersForUser(userId) {
  const orders = await ordersRepository.getOrdersByUser(userId);
  if (orders.length === 0) {
    return [];
  }

  const orderIds = orders.map((o) => o.id);
  const items = await ordersRepository.getItemsByOrderIds(orderIds);

  const itemsByOrder = new Map();
  for (const item of items) {
    if (!itemsByOrder.has(item.order_id)) {
      itemsByOrder.set(item.order_id, []);
    }
    itemsByOrder.get(item.order_id).push(item);
  }

  return orders.map((order) => ({
    ...order,
    items: itemsByOrder.get(order.id) || [],
  }));
}

module.exports = {
  createOrderForUser,
  getOrder,
  getOrdersForUser,
};
