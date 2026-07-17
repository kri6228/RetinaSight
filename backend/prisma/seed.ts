/**
 * RetinaSight — Database Seed Script
 * Phase 2: Creates the initial SUPER_ADMIN user.
 *
 * Usage: npm run db:seed
 *
 * Required environment variables (set in .env):
 *   SUPER_ADMIN_EMAIL
 *   SUPER_ADMIN_PASSWORD
 *   SUPER_ADMIN_FIRST_NAME
 *   SUPER_ADMIN_LAST_NAME
 *
 * The script is idempotent — running it twice will NOT create duplicate users.
 * If the SUPER_ADMIN with the given email already exists, it is left unchanged.
 *
 * Security:
 *   • The plaintext password is NEVER logged or printed.
 *   • Only the hashed password is stored in the database.
 */
import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '../src/generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

function createPrismaClient(): PrismaClient {
  const connectionString = process.env['DATABASE_URL'];
  if (!connectionString) {
    throw new Error('[seed] DATABASE_URL environment variable is not set.');
  }
  const adapter = new PrismaPg({ connectionString });
  return new PrismaClient({ adapter });
}

const prisma = createPrismaClient();

async function main(): Promise<void> {
  console.log('[seed] Starting RetinaSight database seed...');

  // ── Validate required env vars ────────────────────────────────────────────
  const email = process.env['SUPER_ADMIN_EMAIL'];
  const password = process.env['SUPER_ADMIN_PASSWORD'];
  const firstName = process.env['SUPER_ADMIN_FIRST_NAME'];
  const lastName = process.env['SUPER_ADMIN_LAST_NAME'];

  if (!email || !password || !firstName || !lastName) {
    throw new Error(
      '[seed] Missing required environment variables: ' +
        'SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD, SUPER_ADMIN_FIRST_NAME, SUPER_ADMIN_LAST_NAME\n' +
        'Copy .env.example to .env and fill in the SUPER_ADMIN_* values.',
    );
  }

  // ── Hash the password (never store or log plaintext) ─────────────────────
  const SALT_ROUNDS = 12;
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

  // ── Upsert SUPER_ADMIN (idempotent) ──────────────────────────────────────
  // Using upsert on email: if user exists, do nothing (update: {}).
  // This ensures repeat runs are safe.
  const superAdmin = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      firstName,
      lastName,
    }, // Updates existing user to match settings in .env
    create: {
      email,
      passwordHash,
      firstName,
      lastName,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      organizationId: null, // SUPER_ADMIN is platform-level — not org-scoped
    },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      organizationId: true,
      createdAt: true,
    },
  });

  // ── Safe output (no password, no hash) ────────────────────────────────────
  console.log('[seed] ✅ SUPER_ADMIN user ensured:');
  console.log(`       ID             : ${superAdmin.id}`);
  console.log(`       Email          : ${superAdmin.email}`);
  console.log(`       Role           : ${superAdmin.role}`);
  console.log(`       Status         : ${superAdmin.status}`);
  console.log(`       Organization   : ${superAdmin.organizationId ?? 'null (platform-level)'}`);
  console.log(`       Created At     : ${superAdmin.createdAt.toISOString()}`);
  console.log('[seed] ✅ Seed completed successfully.');
}

main()
  .catch((err: unknown) => {
    console.error('[seed] ❌ Seed failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
