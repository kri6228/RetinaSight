/**
 * RetinaSight — Database Seed Script
 * Populates default organizations, administrators, clinicians, patients, and cases
 * for college presentation.
 *
 * Usage: npm run db:seed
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

  // 1. Seed Super Admin
  const email = process.env['SUPER_ADMIN_EMAIL'] || 'admin_1@retinasight.com';
  const password = process.env['SUPER_ADMIN_PASSWORD'] || 'WE_created_the_password';
  const firstName = process.env['SUPER_ADMIN_FIRST_NAME'] || 'Super';
  const lastName = process.env['SUPER_ADMIN_LAST_NAME'] || 'Admin';

  const SALT_ROUNDS = 12;
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const commonPasswordHash = await bcrypt.hash('Password123!', SALT_ROUNDS);

  const superAdmin = await prisma.user.upsert({
    where: { email },
    update: {
      passwordHash,
      firstName,
      lastName,
    },
    create: {
      email,
      passwordHash,
      firstName,
      lastName,
      role: 'SUPER_ADMIN',
      status: 'ACTIVE',
      organizationId: null,
    },
  });
  console.log(`[seed] ✅ SUPER_ADMIN ensured: ${superAdmin.email}`);

  // 2. Seed Hospital Organization
  let hospitalOrg = await prisma.organization.findFirst({
    where: { name: 'City General Hospital' },
  });

  if (!hospitalOrg) {
    hospitalOrg = await prisma.organization.create({
      data: {
        name: 'City General Hospital',
        type: 'HOSPITAL',
        status: 'ACTIVE',
      },
    });
  }
  console.log(`[seed] ✅ Hospital Org Ensured: ${hospitalOrg.name} (${hospitalOrg.id})`);

  // 3. Seed Hospital Staff
  const hospitalAdmin = await prisma.user.upsert({
    where: { email: 'hospital_admin@retinasight.com' },
    update: { passwordHash: commonPasswordHash },
    create: {
      email: 'hospital_admin@retinasight.com',
      passwordHash: commonPasswordHash,
      firstName: 'John',
      lastName: 'Doe',
      role: 'HOSPITAL_ADMIN',
      status: 'ACTIVE',
      organizationId: hospitalOrg.id,
    },
  });
  console.log(`[seed]    - Hospital Admin Ensured: ${hospitalAdmin.email}`);

  const hospitalDoctor = await prisma.user.upsert({
    where: { email: 'hospital_doctor@retinasight.com' },
    update: { passwordHash: commonPasswordHash },
    create: {
      email: 'hospital_doctor@retinasight.com',
      passwordHash: commonPasswordHash,
      firstName: 'Alice',
      lastName: 'Smith',
      role: 'DOCTOR',
      status: 'ACTIVE',
      organizationId: hospitalOrg.id,
    },
  });
  console.log(`[seed]    - Hospital Doctor Ensured: ${hospitalDoctor.email}`);

  const hospitalLab = await prisma.user.upsert({
    where: { email: 'hospital_lab@retinasight.com' },
    update: { passwordHash: commonPasswordHash },
    create: {
      email: 'hospital_lab@retinasight.com',
      passwordHash: commonPasswordHash,
      firstName: 'Robert',
      lastName: 'Johnson',
      role: 'LAB_ASSISTANT',
      status: 'ACTIVE',
      organizationId: hospitalOrg.id,
    },
  });
  console.log(`[seed]    - Hospital Lab Assistant Ensured: ${hospitalLab.email}`);

  // 4. Seed Clinic Organization
  let clinicOrg = await prisma.organization.findFirst({
    where: { name: 'Metro Eye Clinic' },
  });

  if (!clinicOrg) {
    clinicOrg = await prisma.organization.create({
      data: {
        name: 'Metro Eye Clinic',
        type: 'CLINIC',
        status: 'ACTIVE',
      },
    });
  }
  console.log(`[seed] ✅ Clinic Org Ensured: ${clinicOrg.name} (${clinicOrg.id})`);

  // 5. Seed Clinic Staff
  const clinicAdmin = await prisma.user.upsert({
    where: { email: 'clinic_admin@retinasight.com' },
    update: { passwordHash: commonPasswordHash },
    create: {
      email: 'clinic_admin@retinasight.com',
      passwordHash: commonPasswordHash,
      firstName: 'William',
      lastName: 'Brown',
      role: 'HOSPITAL_ADMIN', // Acts as clinic administrator, can toggle roles
      status: 'ACTIVE',
      organizationId: clinicOrg.id,
    },
  });
  console.log(`[seed]    - Clinic Administrator (Role Toggling Enabled) Ensured: ${clinicAdmin.email}`);

  const clinicDoctor = await prisma.user.upsert({
    where: { email: 'clinic_doctor@retinasight.com' },
    update: { passwordHash: commonPasswordHash },
    create: {
      email: 'clinic_doctor@retinasight.com',
      passwordHash: commonPasswordHash,
      firstName: 'Sarah',
      lastName: 'Davis',
      role: 'DOCTOR',
      status: 'ACTIVE',
      organizationId: clinicOrg.id,
    },
  });
  console.log(`[seed]    - Clinic Doctor Ensured: ${clinicDoctor.email}`);

  const clinicLab = await prisma.user.upsert({
    where: { email: 'clinic_lab@retinasight.com' },
    update: { passwordHash: commonPasswordHash },
    create: {
      email: 'clinic_lab@retinasight.com',
      passwordHash: commonPasswordHash,
      firstName: 'Michael',
      lastName: 'Miller',
      role: 'LAB_ASSISTANT',
      status: 'ACTIVE',
      organizationId: clinicOrg.id,
    },
  });
  console.log(`[seed]    - Clinic Lab Assistant Ensured: ${clinicLab.email}`);

  // 6. Seed Sample Patients
  // Hospital Patient
  const hospitalPatient = await prisma.patient.upsert({
    where: {
      organizationId_patientCode: {
        organizationId: hospitalOrg.id,
        patientCode: 'HOS000001',
      },
    },
    update: {},
    create: {
      patientCode: 'HOS000001',
      firstName: 'David',
      lastName: 'Wilson',
      dateOfBirth: new Date('1980-05-15'),
      gender: 'MALE',
      phone: '9876543210',
      email: 'david.wilson@mail.com',
      address: '123 Hospital St, Cityville',
      organizationId: hospitalOrg.id,
    },
  });
  console.log(`[seed] ✅ Sample Patient Ensured in Hospital: ${hospitalPatient.firstName} ${hospitalPatient.lastName}`);

  // Clinic Patient
  const clinicPatient = await prisma.patient.upsert({
    where: {
      organizationId_patientCode: {
        organizationId: clinicOrg.id,
        patientCode: 'CLI000001',
      },
    },
    update: {},
    create: {
      patientCode: 'CLI000001',
      firstName: 'Emily',
      lastName: 'Taylor',
      dateOfBirth: new Date('1992-10-22'),
      gender: 'FEMALE',
      phone: '9123456789',
      email: 'emily.taylor@mail.com',
      address: '456 Clinic Ave, Metrocity',
      organizationId: clinicOrg.id,
    },
  });
  console.log(`[seed] ✅ Sample Patient Ensured in Clinic: ${clinicPatient.firstName} ${clinicPatient.lastName}`);

  // 7. Seed Sample Cases
  // Using findFirst to prevent double creation of cases on re-runs
  let hospitalCase = await prisma.patientCase.findFirst({
    where: { patientId: hospitalPatient.id },
  });

  if (!hospitalCase) {
    hospitalCase = await prisma.patientCase.create({
      data: {
        patientId: hospitalPatient.id,
        organizationId: hospitalOrg.id,
        createdById: hospitalDoctor.id,
        assignedDoctorId: hospitalDoctor.id,
        status: 'ASSIGNED',
        clinicalReason: 'Routine diabetic retinopathy screening',
        notes: 'Patient has a history of type-2 diabetes for 5 years.',
      },
    });
  }
  console.log(`[seed] ✅ Sample Case created in Hospital (ID: ${hospitalCase.id})`);

  let clinicCase = await prisma.patientCase.findFirst({
    where: { patientId: clinicPatient.id },
  });

  if (!clinicCase) {
    clinicCase = await prisma.patientCase.create({
      data: {
        patientId: clinicPatient.id,
        organizationId: clinicOrg.id,
        createdById: clinicDoctor.id,
        assignedDoctorId: clinicDoctor.id,
        status: 'ASSIGNED',
        clinicalReason: 'Complaining of blurred central vision',
        notes: 'Possible signs of macular degeneration.',
      },
    });
  }
  console.log(`[seed] ✅ Sample Case created in Clinic (ID: ${clinicCase.id})`);

  console.log('[seed] ✅ Seed completed successfully. All test accounts and patients are active!');
}

main()
  .catch((err: unknown) => {
    console.error('[seed] ❌ Seed failed:', err instanceof Error ? err.message : err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
