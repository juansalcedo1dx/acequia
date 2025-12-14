// src/modules/products/products.service.js
const { getPagination } = require('../../utils/pagination');
const productsRepository = require('./products.repository');

function createError(message, status) {
  const err = new Error(message);
  err.status = status;
  return err;
}

async function listProducts(query) {
  const { limit, offset, page } = getPagination(query);
  const [items, total] = await Promise.all([
    productsRepository.findAll({ limit, offset }),
    productsRepository.countAll(),
  ]);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
}

async function getProductById(id) {
  const product = await productsRepository.findById(id);
  if (!product) {
    throw createError('Producto no encontrado', 404);
  }
  return product;
}

async function createProduct(payload) {
  const { name, slug, description = null, price = 0, stock = 0, imageUrl = null } = payload;

  if (!name || !slug) {
    throw createError('Nombre y slug son obligatorios', 400);
  }

  const priceNumber = Number(price);
  const stockNumber = Number(stock);

  if (Number.isNaN(priceNumber) || priceNumber < 0) {
    throw createError('Precio inválido', 400);
  }

  if (!Number.isInteger(stockNumber) || stockNumber < 0) {
    throw createError('Stock inválido', 400);
  }

  const product = await productsRepository.createProduct({
    name,
    slug,
    description,
    price: priceNumber,
    stock: stockNumber,
    imageUrl,
  });

  return product;
}

async function updateProduct(id, payload) {
  const {
    name = null,
    slug = null,
    description = null,
    price = null,
    stock = null,
    imageUrl = null,
    isActive = null,
  } = payload;

  let priceNumber = null;
  let stockNumber = null;

  if (price !== null && price !== undefined) {
    priceNumber = Number(price);
    if (Number.isNaN(priceNumber) || priceNumber < 0) {
      throw createError('Precio inválido', 400);
    }
  }

  if (stock !== null && stock !== undefined) {
    stockNumber = Number(stock);
    if (!Number.isInteger(stockNumber) || stockNumber < 0) {
      throw createError('Stock inválido', 400);
    }
  }

  const updated = await productsRepository.updateProduct(id, {
    name,
    slug,
    description,
    price: priceNumber,
    stock: stockNumber,
    imageUrl,
    isActive,
  });

  if (!updated) {
    throw createError('Producto no encontrado', 404);
  }

  return updated;
}

async function deleteProduct(id) {
  const deleted = await productsRepository.softDeleteProduct(id);
  if (!deleted) {
    throw createError('Producto no encontrado', 404);
  }
  return;
}

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
