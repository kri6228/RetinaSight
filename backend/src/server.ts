import app from './app';
import env from './config/env';

const server = app.listen(env.PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════════╗
  ║         RetinaSight API — Server Ready       ║
  ╠══════════════════════════════════════════════╣
  ║  Environment : ${env.NODE_ENV.padEnd(28)}║
  ║  Port        : ${String(env.PORT).padEnd(28)}║
  ║  Frontend URL: ${env.FRONTEND_URL.padEnd(28)}║
  ╚══════════════════════════════════════════════╝
  `);
});

// Graceful shutdown on SIGTERM / SIGINT
const shutdown = (signal: string): void => {
  console.log(`\n[server] Received ${signal}. Shutting down gracefully...`);
  server.close(() => {
    console.log('[server] HTTP server closed.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: unknown) => {
  console.error('[server] Unhandled rejection:', reason);
  server.close(() => process.exit(1));
});
