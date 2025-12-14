// src/modules/orders/orders.routes.js
const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../../middlewares/authMiddleware');
const ordersController = require('./orders.controller');

// IMPORTANTE: rutas más específicas primero

// GET /api/orders/my  → pedidos del usuario actual
router.get('/my', authMiddleware, ordersController.getMyOrders);

// POST /api/orders    → checkout
router.post('/', authMiddleware, ordersController.createOrder);

// GET /api/orders/:id → detalle de un pedido
router.get('/:id', authMiddleware, ordersController.getOrder);

module.exports = router;
