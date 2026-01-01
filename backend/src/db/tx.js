const prisma = require("./client");

async function tx(fn) {
  return prisma.$transaction(async (trx) => fn(trx));
}

module.exports = { tx };
