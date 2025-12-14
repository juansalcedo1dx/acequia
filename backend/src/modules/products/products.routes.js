// src/modules/products/products.routes.js
const express = require('express');
const router = express.Router();
const productsController = require('./products.controller');
const { authMiddleware } = require('../../middlewares/authMiddleware');
const { roleMiddleware } = require('../../middlewares/roleMiddleware');

// Rutas públicas
// GET /api/products
router.get('/', productsController.getProducts);

// GET /api/products/:id
router.get('/:id', productsController.getProduct);

// Rutas solo admin
// POST /api/products
router.post(
  '/',
  authMiddleware,
  roleMiddleware(['admin']),
  productsController.createProduct
);

// PATCH /api/products/:id
router.patch(
  '/:id',
  authMiddleware,
  roleMiddleware(['admin']),
  productsController.updateProduct
);

// DELETE /api/products/:id
router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware(['admin']),
  productsController.deleteProduct
);

module.exports = router;
