const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  // Limpieza ordenada (dev)
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // User demo
  const user = await prisma.user.create({
    data: {
      email: "demo@local.dev",
      passwordHash: "mock_hash",
      role: "customer",
    },
  });

  // Productos demo
  await prisma.product.createMany({
    data: [
      {
        name: "Producto Demo 1",
        slug: "producto-demo-1",
        description: "Mock",
        price: 19990,
        stock: 10,
        imageUrl: null,
        isActive: true,
      },
      {
        name: "Producto Demo 2",
        slug: "producto-demo-2",
        description: "Mock",
        price: 29990,
        stock: 5,
        imageUrl: null,
        isActive: true,
      },
    ],
  });

  console.log("Seed listo:", { userEmail: user.email });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
