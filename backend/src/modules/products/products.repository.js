const { prisma } = require('../../db');

const productSelect = {
  id: true,
  name: true,
  slug: true,
  description: true,
  price: true,
  stock: true,
  imageUrl: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
};

async function findAll({ limit = 20, offset = 0 }) {
  return prisma.product.findMany({
    where: { isActive: true },
    orderBy: { createdAt: 'desc' },
    take: Number(limit),
    skip: Number(offset),
    select: productSelect,
  });
}

async function countAll() {
  return prisma.product.count({
    where: { isActive: true },
  });
}

async function findById(id) {
  return prisma.product.findFirst({
    where: { id, isActive: true },
    select: productSelect,
  });
}

async function createProduct({ name, slug, description, price, stock, imageUrl }) {
  return prisma.product.create({
    data: {
      name,
      slug,
      description: description ?? null,
      price,
      stock: stock ?? 0,
      imageUrl: imageUrl ?? null,
      // isActive por default true (schema)
    },
    select: productSelect,
  });
}

// actualizar un producto
async function updateProduct(id, { name, slug, description, price, stock, imageUrl, isActive }) {
  // Prisma ya maneja updatedAt si agregas @updatedAt en schema (lo haremos después si quieres).
  // Por ahora, actualiza solo lo que venga definido.
  const data = {};
  if (name !== undefined) data.name = name;
  if (slug !== undefined) data.slug = slug;
  if (description !== undefined) data.description = description;
  if (price !== undefined) data.price = price;
  if (stock !== undefined) data.stock = stock;
  if (imageUrl !== undefined) data.imageUrl = imageUrl;
  if (isActive !== undefined) data.isActive = isActive;

  try {
    return await prisma.product.update({
      where: { id },
      data,
      select: productSelect,
    });
  } catch (e) {
    // Si no existe, mantiene tu comportamiento de "null"
    if (e && e.code === 'P2025') return null;
    throw e;
  }
}

// borrado lógico: marcar is_active = FALSE
async function softDeleteProduct(id) {
  try {
    const result = await prisma.product.update({
      where: { id },
      data: { isActive: false },
      select: { id: true },
    });
    return result;
  } catch (e) {
    if (e && e.code === 'P2025') return null;
    throw e;
  }
}

module.exports = {
  findAll,
  countAll,
  findById,
  createProduct,
  updateProduct,
  softDeleteProduct,
};
