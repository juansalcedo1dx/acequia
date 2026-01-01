const { prisma } = require('../../db');

async function findUserByEmail(email) {
  return prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      email: true,
      passwordHash: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

async function createUser({ email, passwordHash, role = 'customer' }) {
  return prisma.user.create({
    data: {
      email,
      passwordHash,
      role,
    },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });
}

module.exports = {
  findUserByEmail,
  createUser,
};
