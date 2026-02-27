require('dotenv').config();
const app = require('./app');
const env = require('./config/env');
const prisma = require('./utils/prisma');

const server = app.listen(env.PORT, () => {
  console.log(`[Ovula API] Running on port ${env.PORT} [${env.NODE_ENV}]`);
});

// Graceful shutdown — drain in-flight requests, then close DB
const gracefulShutdown = async (signal) => {
  console.log(`[Ovula API] ${signal} — shutting down gracefully…`);
  server.close(async () => {
    console.log('[Ovula API] HTTP server closed');
    await prisma.$disconnect();
    console.log('[Ovula API] Prisma disconnected');
    process.exit(0);
  });
  // Force-kill after 10s if requests don't drain
  setTimeout(() => {
    console.error('[Ovula API] Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT',  () => gracefulShutdown('SIGINT'));
