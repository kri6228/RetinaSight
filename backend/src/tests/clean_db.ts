import { PrismaClient } from '../generated/prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  console.error('DATABASE_URL is not set.');
  process.exit(1);
}

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Resetting database tables...');
  
  await prisma.auditLog.deleteMany({});
  console.log('✓ Deleted all audit logs');

  await prisma.invitation.deleteMany({});
  console.log('✓ Deleted all invitations');

  await prisma.doctorReview.deleteMany({});
  console.log('✓ Deleted all doctor reviews');

  await prisma.prediction.deleteMany({});
  console.log('✓ Deleted all predictions');

  await prisma.medicalImage.deleteMany({});
  console.log('✓ Deleted all medical images');

  await prisma.patientCase.deleteMany({});
  console.log('✓ Deleted all patient cases');

  await prisma.patient.deleteMany({});
  console.log('✓ Deleted all patients');

  await prisma.user.deleteMany({});
  console.log('✓ Deleted all users');

  await prisma.organization.deleteMany({});
  console.log('✓ Deleted all organizations');

  console.log('Database reset complete!');
}

main()
  .catch((e) => {
    console.error('Error resetting database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
