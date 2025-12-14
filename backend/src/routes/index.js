// src/routes/index.js
const express = require('express');
const healthRouter = require('./health.routes');
const authRoutes = require('../modules/auth/auth.routes');
const productRoutes = require('../modules/products/products.routes');
const orderRoutes = require('../modules/orders/orders.routes');

const router = express.Router();

router.use('/health', healthRouter);
router.use('/auth', authRoutes);
router.use('/products', productRoutes);
router.use('/orders', orderRoutes);

// TODO: add users, carts, etc.

module.exports = router;
