const { PrismaClient } = require('@prisma/client');

// Singleton pattern — prevents connection pool exhaustion
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient({ log: ['error'] });
} else {
  // In development, reuse across hot-reloads
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({ log: ['query', 'error'] });
  }
  prisma = global.__prisma;
}

module.exports = prisma;
