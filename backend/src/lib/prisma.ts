/**
 * Prisma Client singleton — Prisma 7 / WASM-based engine approach.
 *
 * Prisma 7 uses a Rust-free, WASM-based client that requires a JavaScript
 * driver adapter for database connectivity. We use @prisma/adapter-pg with
 * the standard `pg` library for Neon PostgreSQL.
 *
 * The `url` is no longer read from schema.prisma — it is passed directly
 * through the adapter (via DATABASE_URL environment variable).
 *
 * Singleton pattern: globalThis prevents multiple PrismaClient instances
 * during development hot-reloading (tsx watch).
 */
import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

function createPrismaClient(): PrismaClient {
  const connectionString = process.env['DATABASE_URL'];

  if (!connectionString) {
    throw new Error(
      '[prisma] DATABASE_URL is not set. ' +
        'Add it to your .env file before starting the server.',
    );
  }

  const adapter = new PrismaPg({ connectionString });

  return new PrismaClient({
    adapter,
    log:
      process.env['NODE_ENV'] === 'development'
        ? ['query', 'warn', 'error']
        : ['warn', 'error'],
  });
}

// Use globalThis to persist the client across hot-reload cycles in development
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env['NODE_ENV'] !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
