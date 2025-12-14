// src/modules/orders/orders.controller.js
const ordersService = require('./orders.service');

async function createOrder(req, res, next) {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      const err = new Error('Usuario no autenticado');
      err.status = 401;
      throw err;
    }

    const order = await ordersService.createOrderForUser(userId, req.body);
    res.status(201).json(order);
  } catch (err) {
    next(err);
  }
}

async function getOrder(req, res, next) {
  try {
    const order = await ordersService.getOrder(req.params.id);
    res.json(order);
  } catch (err) {
    next(err);
  }
}

// 🔹 NUEVO: listar pedidos del usuario autenticado
async function getMyOrders(req, res, next) {
  try {
    const userId = req.user?.sub;
    if (!userId) {
      const err = new Error('Usuario no autenticado');
      err.status = 401;
      throw err;
    }

    const orders = await ordersService.getOrdersForUser(userId);
    res.json(orders);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createOrder,
  getOrder,
  getMyOrders,
};
