import app from './app';
import env from './config/env';

const server = app.listen(env.PORT);

// Graceful shutdown on SIGTERM / SIGINT
const shutdown = (signal: string): void => {
  console.log(`[server] Shutting down on signal: ${signal}`);
  server.close(() => {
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
