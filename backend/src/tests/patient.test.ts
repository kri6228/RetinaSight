import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../app';
import prisma from '../lib/prisma';
import { generateToken } from '../utils/jwt';

describe('Patient Management Phase 5 Tests', () => {
  const TEST_PASSWORD = 'TestPassword123!';
  let hashedPassword = '';

  // Clean-up targets
  const createdOrgIds: string[] = [];
  const createdUserIds: string[] = [];
  const createdPatientIds: string[] = [];

  // Tokens
  let superAdminToken = '';
  let hospitalAdminAToken = '';
  let doctorAToken = '';
  let doctorBToken = '';
  let labAssistantAToken = '';

  // IDs
  let orgAId = '';
  let orgBId = '';
  let patientAId = '';
  let patientA2Id = '';
  let patientBId = '';

  beforeAll(async () => {
    hashedPassword = await bcrypt.hash(TEST_PASSWORD, 10);

    const uniqueEmail = (prefix: string) =>
      `${prefix}_${Date.now()}_${Math.random().toString(36).substring(7)}@test.local`;

    // 1. Create Organization A & B
    const orgA = await prisma.organization.create({
      data: { name: 'Alpha Hospital', type: 'HOSPITAL', status: 'ACTIVE' },
    });
    orgAId = orgA.id;
    createdOrgIds.push(orgAId);

    const orgB = await prisma.organization.create({
      data: { name: 'Beta Clinic', type: 'CLINIC', status: 'ACTIVE' },
    });
    orgBId = orgB.id;
    createdOrgIds.push(orgBId);

    // 2. Create Users
    // SUPER_ADMIN
    const superAdmin = await prisma.user.create({
      data: {
        email: uniqueEmail('sa'),
        passwordHash: hashedPassword,
        firstName: 'Super',
        lastName: 'Admin',
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
        organizationId: null,
      },
    });
    createdUserIds.push(superAdmin.id);
    superAdminToken = generateToken({
      sub: superAdmin.id,
      role: 'SUPER_ADMIN',
      organizationId: null,
    });

    // Org A HOSPITAL_ADMIN
    const hospitalAdminA = await prisma.user.create({
      data: {
        email: uniqueEmail('admin_a'),
        passwordHash: hashedPassword,
        firstName: 'Admin',
        lastName: 'A',
        role: 'HOSPITAL_ADMIN',
        status: 'ACTIVE',
        organizationId: orgAId,
      },
    });
    createdUserIds.push(hospitalAdminA.id);
    hospitalAdminAToken = generateToken({
      sub: hospitalAdminA.id,
      role: 'HOSPITAL_ADMIN',
      organizationId: orgAId,
    });

    // Org A DOCTOR
    const doctorA = await prisma.user.create({
      data: {
        email: uniqueEmail('doc_a'),
        passwordHash: hashedPassword,
        firstName: 'Doctor',
        lastName: 'A',
        role: 'DOCTOR',
        status: 'ACTIVE',
        organizationId: orgAId,
      },
    });
    createdUserIds.push(doctorA.id);
    doctorAToken = generateToken({
      sub: doctorA.id,
      role: 'DOCTOR',
      organizationId: orgAId,
    });

    // Org B DOCTOR
    const doctorB = await prisma.user.create({
      data: {
        email: uniqueEmail('doc_b'),
        passwordHash: hashedPassword,
        firstName: 'Doctor',
        lastName: 'B',
        role: 'DOCTOR',
        status: 'ACTIVE',
        organizationId: orgBId,
      },
    });
    createdUserIds.push(doctorB.id);
    doctorBToken = generateToken({
      sub: doctorB.id,
      role: 'DOCTOR',
      organizationId: orgBId,
    });

    // Org A LAB_ASSISTANT
    const labA = await prisma.user.create({
      data: {
        email: uniqueEmail('lab_a'),
        passwordHash: hashedPassword,
        firstName: 'Lab',
        lastName: 'A',
        role: 'LAB_ASSISTANT',
        status: 'ACTIVE',
        organizationId: orgAId,
      },
    });
    createdUserIds.push(labA.id);
    labAssistantAToken = generateToken({
      sub: labA.id,
      role: 'LAB_ASSISTANT',
      organizationId: orgAId,
    });
  });

  afterAll(async () => {
    // Delete patient records associated with our created organizations
    if (createdOrgIds.length > 0) {
      await prisma.patient.deleteMany({
        where: { organizationId: { in: createdOrgIds } },
      });
    }

    // Delete user records
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }

    // Delete organization records
    if (createdOrgIds.length > 0) {
      await prisma.organization.deleteMany({
        where: { id: { in: createdOrgIds } },
      });
    }
  });

  describe('Permissions & RBAC Checks', () => {
    it('1. SUPER_ADMIN is denied access to create patients (403)', async () => {
      const res = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          firstName: 'Illegal',
          lastName: 'Patient',
          dateOfBirth: '1990-01-01',
          gender: 'MALE',
        });
      expect(res.status).toBe(403);
    });

    it('2. SUPER_ADMIN is denied access to list patients (403)', async () => {
      const res = await request(app)
        .get('/api/v1/patients')
        .set('Authorization', `Bearer ${superAdminToken}`);
      expect(res.status).toBe(403);
    });

    it('3. HOSPITAL_ADMIN is denied access to create patient (403)', async () => {
      const res = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${hospitalAdminAToken}`)
        .send({
          firstName: 'No',
          lastName: 'Create',
          dateOfBirth: '1985-05-05',
          gender: 'FEMALE',
        });
      expect(res.status).toBe(403);
    });

    it('4. HOSPITAL_ADMIN is allowed to list patients (200)', async () => {
      const res = await request(app)
        .get('/api/v1/patients')
        .set('Authorization', `Bearer ${hospitalAdminAToken}`);
      expect(res.status).toBe(200);
      expect(res.body.data.patients).toBeInstanceOf(Array);
    });

    it('5. DOCTOR is allowed to create patient (201)', async () => {
      const res = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          firstName: 'John',
          lastName: 'Doe',
          dateOfBirth: '1980-05-15T00:00:00.000Z',
          gender: 'MALE',
          email: ' JOHN.DOE@EMAIL.COM  ',
          phone: ' 1234567890 ',
          address: '123 Main St',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.patient.id).toBeDefined();
      expect(res.body.data.patient.firstName).toBe('John');
      expect(res.body.data.patient.lastName).toBe('Doe');
      expect(res.body.data.patient.email).toBe('john.doe@email.com'); // lowercased & trimmed
      expect(res.body.data.patient.phone).toBe('1234567890'); // trimmed
      expect(res.body.data.patient.patientCode).toMatch(/^ALP\d{6}$/); // Alpha Hospital -> ALP prefix + sequential number

      patientAId = res.body.data.patient.id;
      createdPatientIds.push(patientAId);
    });

    it('6. LAB_ASSISTANT is allowed to create patient (201)', async () => {
      const res = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${labAssistantAToken}`)
        .send({
          firstName: 'Alice',
          lastName: 'Wonderland',
          dateOfBirth: '1995-10-10',
          gender: 'FEMALE',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.patient.firstName).toBe('Alice');
      expect(res.body.data.patient.patientCode).toBe('ALP000002'); // incremented sequentially

      patientA2Id = res.body.data.patient.id;
      createdPatientIds.push(patientA2Id);
    });
  });

  describe('Sequential Patient Code & Concurrency', () => {
    it('7. Patient codes are unique and sequential per organization', async () => {
      // Create patient in Org B to check separate sequence starting
      const res = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorBToken}`)
        .send({
          firstName: 'Bob',
          lastName: 'Sponge',
          dateOfBirth: '2000-01-01',
          gender: 'OTHER',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.patient.patientCode).toBe('BET000001'); // Beta Clinic -> BET000001

      patientBId = res.body.data.patient.id;
      createdPatientIds.push(patientBId);
    });

    it('8. Handles concurrency conflicts and safely prevents duplicate code failures', async () => {
      // Trigger multiple concurrent creations under Org A
      const promises = Array.from({ length: 5 }).map((_, i) =>
        request(app)
          .post('/api/v1/patients')
          .set('Authorization', `Bearer ${doctorAToken}`)
          .send({
            firstName: `Concurrent`,
            lastName: `${i}`,
            dateOfBirth: '1990-01-01',
            gender: 'MALE',
          }),
      );

      const responses = await Promise.all(promises);

      // Verify all requests completed successfully (201)
      const statuses = responses.map((r) => r.status);
      expect(statuses).toEqual([201, 201, 201, 201, 201]);

      // Collect codes and check uniqueness
      const codes = responses.map((r) => r.body.data.patient.patientCode);
      const uniqueCodes = new Set(codes);
      expect(uniqueCodes.size).toBe(5);

      // Confirm all of them start with ALP and incremented sequential numbers
      codes.forEach((code) => {
        expect(code).toMatch(/^ALP00000[3-7]$/);
        // Add to clean-up
        const id = responses.find((r) => r.body.data.patient.patientCode === code)?.body.data.patient.id;
        if (id) createdPatientIds.push(id);
      });
    });
  });

  describe('Validation & Normalization Rules', () => {
    it('9. Rejects patient create with missing names', async () => {
      const res = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          lastName: 'NoFirst',
          dateOfBirth: '1990-01-01',
        });
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('First name is required');
    });

    it('10. Rejects invalid date of birth formats', async () => {
      const res = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          firstName: 'Bad',
          lastName: 'Date',
          dateOfBirth: 'not-a-date',
        });
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Invalid date of birth format');
    });

    it('11. Database record does not store Age', async () => {
      const record = await prisma.patient.findUnique({
        where: { id: patientAId },
      });
      expect((record as any).age).toBeUndefined();
    });

    it('12. Whitespace, empty values, and emails are properly normalized', async () => {
      const res = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          firstName: 'Normalizer',
          lastName: 'Test',
          dateOfBirth: '1990-01-01',
          email: '', // should become null
          phone: '   ', // should become null
          address: '  My Address  ', // should be trimmed
        });

      expect(res.status).toBe(201);
      expect(res.body.data.patient.email).toBeNull();
      expect(res.body.data.patient.phone).toBeNull();
      expect(res.body.data.patient.address).toBe('My Address');
      createdPatientIds.push(res.body.data.patient.id);
    });

    it('12a. Multiple patients are allowed to share the same phone number', async () => {
      const phone = '9876543210';
      const res1 = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          firstName: 'SiblingOne',
          lastName: 'Doe',
          phone,
        });
      expect(res1.status).toBe(201);

      const res2 = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          firstName: 'SiblingTwo',
          lastName: 'Doe',
          phone,
        });
      expect(res2.status).toBe(201);
      expect(res2.body.data.patient.phone).toBe(phone);
    });

    it('12b. Patient email is optional during creation and can be fully omitted', async () => {
      const res = await request(app)
        .post('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          firstName: 'NoEmail',
          lastName: 'Patient',
        });
      expect(res.status).toBe(201);
      expect(res.body.data.patient.email).toBeNull();
    });
  });

  describe('Patient Search, Pagination & Listing', () => {
    it('13. Supports search by code, firstName, lastName, phone, or global search', async () => {
      const res = await request(app)
        .get('/api/v1/patients?search=Wonderland')
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.patients.length).toBe(1);
      expect(res.body.data.patients[0].firstName).toBe('Alice');
    });

    it('14. Supports filtering by patientCode', async () => {
      const res = await request(app)
        .get('/api/v1/patients?patientCode=ALP000001')
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.patients.length).toBe(1);
      expect(res.body.data.patients[0].id).toBe(patientAId);
    });

    it('15. Supports sorting: newest patients first', async () => {
      const res = await request(app)
        .get('/api/v1/patients?limit=2')
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.patients.length).toBe(2);
      // Newest patient is generated last in concurrency test (e.g. ALP000007 or similar)
      const firstCreatedTime = new Date(res.body.data.patients[0].createdAt).getTime();
      const secondCreatedTime = new Date(res.body.data.patients[1].createdAt).getTime();
      expect(firstCreatedTime).toBeGreaterThanOrEqual(secondCreatedTime);
    });

    it('16. Returns pagination metadata', async () => {
      const res = await request(app)
        .get('/api/v1/patients?page=1&limit=2')
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.pagination).toBeDefined();
      expect(res.body.data.pagination.page).toBe(1);
      expect(res.body.data.pagination.limit).toBe(2);
      expect(res.body.data.pagination.total).toBeGreaterThanOrEqual(7);
      expect(res.body.data.pagination.totalPages).toBeDefined();
    });
  });

  describe('Patient Updates', () => {
    it('17. Allows updating firstName, lastName, phone, email, address, gender, dateOfBirth', async () => {
      const res = await request(app)
        .patch(`/api/v1/patients/${patientAId}`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          firstName: 'Jonathan',
          lastName: 'Doey',
          phone: '9876543210',
          email: 'updated@email.com',
          address: '456 Alternate St',
          gender: 'FEMALE',
          dateOfBirth: '1981-06-20T00:00:00.000Z',
        });

      expect(res.status).toBe(200);
      expect(res.body.data.patient.firstName).toBe('Jonathan');
      expect(res.body.data.patient.lastName).toBe('Doey');
      expect(res.body.data.patient.phone).toBe('9876543210');
      expect(res.body.data.patient.email).toBe('updated@email.com');
      expect(res.body.data.patient.address).toBe('456 Alternate St');
      expect(res.body.data.patient.gender).toBe('FEMALE');
      expect(new Date(res.body.data.patient.dateOfBirth).toISOString()).toBe('1981-06-20T00:00:00.000Z');
    });

    it('18. Rejects empty patch request (400)', async () => {
      const res = await request(app)
        .patch(`/api/v1/patients/${patientAId}`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Update body cannot be empty');
    });

    it('19. Rejects updates to organizationId or patientCode (400)', async () => {
      const res = await request(app)
        .patch(`/api/v1/patients/${patientAId}`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          patientCode: 'HACK0001',
          organizationId: '00000000-0000-0000-0000-000000000000',
        });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Modifying keys is not allowed');
    });
  });

  describe('Multi-Tenant Isolation Security', () => {
    it('20. Doctor B from Org B cannot list patients of Org A', async () => {
      const res = await request(app)
        .get('/api/v1/patients')
        .set('Authorization', `Bearer ${doctorBToken}`);

      expect(res.status).toBe(200);
      // Org B only has Bob Sponge (patientBId)
      expect(res.body.data.patients.length).toBe(1);
      expect(res.body.data.patients[0].id).toBe(patientBId);
    });

    it('21. Doctor B from Org B cannot retrieve patient from Org A (404)', async () => {
      const res = await request(app)
        .get(`/api/v1/patients/${patientAId}`)
        .set('Authorization', `Bearer ${doctorBToken}`);

      // Returning 404 instead of 403 prevents cross-tenant existence enumeration
      expect(res.status).toBe(404);
      expect(res.body.message).toContain('Patient not found');
    });

    it('22. Doctor B from Org B cannot update patient from Org A (404)', async () => {
      const res = await request(app)
        .patch(`/api/v1/patients/${patientAId}`)
        .set('Authorization', `Bearer ${doctorBToken}`)
        .send({
          firstName: 'Hacked',
        });

      expect(res.status).toBe(404);
      expect(res.body.message).toContain('Patient not found');
    });

    it('23. Param UUID format checking intercepts invalid IDs before database queries (400)', async () => {
      const res = await request(app)
        .get('/api/v1/patients/not-a-valid-uuid')
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Invalid patient ID format');
    });
  });
});
