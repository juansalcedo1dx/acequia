const { prisma } = require('../../db');

const orderSelect = {
  id: true,
  userId: true,
  totalAmount: true,
  status: true,
  createdAt: true,
  updatedAt: true,
};

const orderItemSelect = {
  id: true,
  orderId: true,
  productId: true,
  quantity: true,
  unitPrice: true,
  subtotal: true,
  createdAt: true,
};

async function createOrder({ userId, totalAmount, status = 'pending' }) {
  return prisma.order.create({
    data: {
      userId,
      totalAmount,
      status,
    },
    select: orderSelect,
  });
}

async function createOrderItems(orderId, items) {
  // Mantiene semántica: devuelve array de items creados.
  // (Prisma createMany no devuelve registros, por eso hacemos create en loop.)
  const createdItems = [];
  for (const item of items) {
    const created = await prisma.orderItem.create({
      data: {
        orderId,
        productId: item.productId,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      },
      select: orderItemSelect,
    });
    createdItems.push(created);
  }
  return createdItems;
}

async function getOrderById(id) {
  const order = await prisma.order.findUnique({
    where: { id },
    select: {
      ...orderSelect,
      items: {
        select: orderItemSelect,
      },
    },
  });

  if (!order) return null;

  // Mantener estructura similar a tu retorno anterior
  return {
    ...order,
    items: order.items,
  };
}

// obtener todos los pedidos de un usuario (sin items)
async function getOrdersByUser(userId) {
  return prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    select: orderSelect,
  });
}

// obtener items por conjunto de pedidos
async function getItemsByOrderIds(orderIds) {
  if (!orderIds || orderIds.length === 0) return [];

  return prisma.orderItem.findMany({
    where: { orderId: { in: orderIds } },
    select: orderItemSelect,
  });
}

module.exports = {
  createOrder,
  createOrderItems,
  getOrderById,
  getOrdersByUser,
  getItemsByOrderIds,
};
