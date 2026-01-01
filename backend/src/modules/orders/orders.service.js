const { prisma } = require('../../db');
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
 *     { productId: "uuid", quantity: 2 },
 *     { productId: "uuid", quantity: 1 }
 *   ]
 * }
 */
async function createOrderForUser(userId, payload) {
  if (!payload || !Array.isArray(payload.items) || payload.items.length === 0) {
    throw createError('El pedido debe tener al menos un ítem', 400);
  }

  const productIds = payload.items.map((it) => it.productId);

  // Leer productos activos (sin SQL)
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, isActive: true },
    select: { id: true, name: true, price: true, stock: true },
  });

  const productsMap = new Map(products.map((p) => [p.id, p]));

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

    // price es Decimal en Prisma; Number() funciona si no hay valores enormes
    const unitPrice = product.price;
    const unitPriceNum = Number(unitPrice);
    const subtotalNum = unitPriceNum * quantity;

    totalAmount += subtotalNum;

    orderItems.push({
      productId: product.id,
      quantity,
      unitPrice,              // Decimal
      subtotal: subtotalNum,   // se convierte a Decimal en create
    });
  }

  // Transacción real: order + items + stock
  const result = await prisma.$transaction(async (trx) => {
    // Crear order
    const order = await trx.order.create({
      data: {
        userId,
        totalAmount,
        status: 'pending',
      },
      select: {
        id: true,
        userId: true,
        totalAmount: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    const itemsWithOrder = [];

    for (const item of orderItems) {
      // Crear item
      const createdItem = await trx.orderItem.create({
        data: {
          orderId: order.id,
          productId: item.productId,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          subtotal: item.subtotal,
        },
        select: {
          id: true,
          orderId: true,
          productId: true,
          quantity: true,
          unitPrice: true,
          subtotal: true,
          createdAt: true,
        },
      });

      itemsWithOrder.push(createdItem);

      // Decrementar stock (misma transacción)
      await trx.product.update({
        where: { id: item.productId },
        data: { stock: { decrement: item.quantity } },
      });
    }

    return {
      ...order,
      items: itemsWithOrder,
    };
  });

  return result;
}

async function getOrder(id) {
  const order = await ordersRepository.getOrderById(id);
  if (!order) {
    throw createError('Pedido no encontrado', 404);
  }
  return order;
}

// listar pedidos del usuario logueado
async function getOrdersForUser(userId) {
  const orders = await ordersRepository.getOrdersByUser(userId);
  if (orders.length === 0) return [];

  const orderIds = orders.map((o) => o.id);
  const items = await ordersRepository.getItemsByOrderIds(orderIds);

  const itemsByOrder = new Map();
  for (const item of items) {
    if (!itemsByOrder.has(item.orderId)) {
      itemsByOrder.set(item.orderId, []);
    }
    itemsByOrder.get(item.orderId).push(item);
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
