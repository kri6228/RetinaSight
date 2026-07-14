// Prisma 7 configuration file.
// Uses the WASM-based (Rust-free) engine approach — the default for Prisma 7.
// The adapter-pg approach requires passing a driver adapter to PrismaClient.
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  seed: {
    run: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
