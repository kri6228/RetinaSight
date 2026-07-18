import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../app';
import prisma from '../lib/prisma';
import { generateToken } from '../utils/jwt';

describe('Management & Isolation Phase 4 Tests', () => {
  const TEST_PASSWORD = 'TestSecurePassword123!';
  let hashedPassword = '';

  // IDs of test records for cleanup
  let orgAId = '';
  let orgBId = '';
  const createdOrgIds: string[] = [];
  const createdUserIds: string[] = [];

  // Tokens
  let superAdminToken = '';
  let adminAToken = '';
  let doctorAToken = '';
  let labAToken = '';

  // Stored target IDs for updates
  let doctorAUserId = '';
  let doctorBUserId = '';
  let hospitalAdminAUserId = '';

  beforeAll(async () => {
    hashedPassword = await bcrypt.hash(TEST_PASSWORD, 10);

    // Create Org A
    const orgA = await prisma.organization.create({
      data: {
        name: 'Org A Hospital',
        type: 'HOSPITAL',
        status: 'ACTIVE',
      },
    });
    orgAId = orgA.id;
    createdOrgIds.push(orgA.id);

    // Create Org B
    const orgB = await prisma.organization.create({
      data: {
        name: 'Org B Clinic',
        type: 'CLINIC',
        status: 'ACTIVE',
      },
    });
    orgBId = orgB.id;
    createdOrgIds.push(orgB.id);

    const uniqueEmail = (prefix: string) =>
      `${prefix}_${Date.now()}_${Math.random().toString(36).substring(7)}@test.local`;

    // 1. Create SUPER_ADMIN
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

    // 2. Create HOSPITAL_ADMIN A
    const adminA = await prisma.user.create({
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
    createdUserIds.push(adminA.id);
    hospitalAdminAUserId = adminA.id;
    adminAToken = generateToken({
      sub: adminA.id,
      role: 'HOSPITAL_ADMIN',
      organizationId: orgAId,
    });

    // 3. Create HOSPITAL_ADMIN B
    const adminB = await prisma.user.create({
      data: {
        email: uniqueEmail('admin_b'),
        passwordHash: hashedPassword,
        firstName: 'Admin',
        lastName: 'B',
        role: 'HOSPITAL_ADMIN',
        status: 'ACTIVE',
        organizationId: orgBId,
      },
    });
    createdUserIds.push(adminB.id);

    // 4. Create DOCTOR A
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
    doctorAUserId = doctorA.id;
    doctorAToken = generateToken({
      sub: doctorA.id,
      role: 'DOCTOR',
      organizationId: orgAId,
    });

    // 5. Create LAB_ASSISTANT A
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
    labAToken = generateToken({
      sub: labA.id,
      role: 'LAB_ASSISTANT',
      organizationId: orgAId,
    });

    // 6. Create DOCTOR B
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
    doctorBUserId = doctorB.id;
  });

  afterAll(async () => {
    // Delete temporary users
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }

    // Delete organizations
    if (createdOrgIds.length > 0) {
      await prisma.organization.deleteMany({
        where: { id: { in: createdOrgIds } },
      });
    }
  });

  // ── RBAC TESTS (1–6) ──────────────────────────────────────────────────────

  describe('RBAC Authorization', () => {
    it('1. Unauthenticated request to protected route returns 401', async () => {
      const res = await request(app).get('/api/v1/organizations');
      expect(res.status).toBe(401);
    });

    it('2. Authenticated user without required role returns 403', async () => {
      const res = await request(app)
        .get('/api/v1/organizations')
        .set('Authorization', `Bearer ${adminAToken}`);
      expect(res.status).toBe(403);
    });

    it('3. SUPER_ADMIN can access organization routes', async () => {
      const res = await request(app)
        .get('/api/v1/organizations')
        .set('Authorization', `Bearer ${superAdminToken}`);
      expect(res.status).toBe(200);
    });

    it('4. HOSPITAL_ADMIN cannot access SUPER_ADMIN organization routes', async () => {
      const res = await request(app)
        .post('/api/v1/organizations')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({ name: 'Hosp', type: 'HOSPITAL' });
      expect(res.status).toBe(403);
    });

    it('5. DOCTOR cannot access staff management routes', async () => {
      const res = await request(app)
        .post('/api/v1/staff')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ firstName: 'Hack', lastName: 'Doc', email: 'hack@test.local', password: 'Password123!', role: 'DOCTOR' });
      expect(res.status).toBe(403);
    });

    it('6. LAB_ASSISTANT cannot access staff management routes', async () => {
      const res = await request(app)
        .post('/api/v1/staff')
        .set('Authorization', `Bearer ${labAToken}`)
        .send({ firstName: 'Hack', lastName: 'Lab', email: 'hack@test.local', password: 'Password123!', role: 'LAB_ASSISTANT' });
      expect(res.status).toBe(403);
    });
  });

  // ── ORGANIZATION TESTS (7–19) ─────────────────────────────────────────────

  describe('Organization Management', () => {
    let createdOrgId = '';

    it('7. SUPER_ADMIN can create HOSPITAL organization', async () => {
      const res = await request(app)
        .post('/api/v1/organizations')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ name: 'Created Hospital A', type: 'HOSPITAL', city: 'Gujarat' });

      expect(res.status).toBe(201);
      expect(res.body.data.organization.type).toBe('HOSPITAL');
      createdOrgId = res.body.data.organization.id;
    });

    it('8. SUPER_ADMIN can create CLINIC organization', async () => {
      const res = await request(app)
        .post('/api/v1/organizations')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ name: 'Created Clinic A', type: 'CLINIC' });

      expect(res.status).toBe(201);
      expect(res.body.data.organization.type).toBe('CLINIC');
      // Cleanup this extra organization immediately
      await prisma.auditLog.deleteMany({ where: { organizationId: res.body.data.organization.id } });
      await prisma.organization.delete({ where: { id: res.body.data.organization.id } });
    });

    it('9. Invalid organization type returns 400', async () => {
      const res = await request(app)
        .post('/api/v1/organizations')
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ name: 'Bad Org', type: 'INVALID_TYPE' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('type');
    });

    it('10. SUPER_ADMIN can list organizations', async () => {
      const res = await request(app)
        .get('/api/v1/organizations')
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.organizations).toBeInstanceOf(Array);
    });

    it('11. Organization pagination works', async () => {
      const res = await request(app)
        .get('/api/v1/organizations?page=1&limit=1')
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.pagination.limit).toBe(1);
    });

    it('12. Organization filtering works', async () => {
      const res = await request(app)
        .get('/api/v1/organizations?status=ACTIVE')
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(200);
      res.body.data.organizations.forEach((org: any) => {
        expect(org.status).toBe('ACTIVE');
      });
    });

    it('13. SUPER_ADMIN can retrieve organization by ID', async () => {
      const res = await request(app)
        .get(`/api/v1/organizations/${createdOrgId}`)
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.organization.id).toBe(createdOrgId);
    });

    it('14. Invalid organization UUID returns 400', async () => {
      const res = await request(app)
        .get('/api/v1/organizations/not-a-uuid')
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Invalid organization ID format');
    });

    it('15. Missing organization returns 404', async () => {
      const nonexistentUuid = '00000000-0000-0000-0000-000000000000';
      const res = await request(app)
        .get(`/api/v1/organizations/${nonexistentUuid}`)
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(404);
    });

    it('16. SUPER_ADMIN can update organization profile', async () => {
      const res = await request(app)
        .patch(`/api/v1/organizations/${createdOrgId}`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ name: 'Updated Org Name', city: 'Updated City' });

      expect(res.status).toBe(200);
      expect(res.body.data.organization.name).toBe('Updated Org Name');
      expect(res.body.data.organization.city).toBe('Updated City');
    });

    it('17. Empty organization PATCH returns 400', async () => {
      const res = await request(app)
        .patch(`/api/v1/organizations/${createdOrgId}`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('cannot be empty');
    });

    it('18. SUPER_ADMIN can change organization status', async () => {
      const res = await request(app)
        .patch(`/api/v1/organizations/${createdOrgId}/status`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ status: 'SUSPENDED' });

      expect(res.status).toBe(200);
      expect(res.body.data.organization.status).toBe('SUSPENDED');
    });

    it('19. Invalid organization status returns 400', async () => {
      const res = await request(app)
        .patch(`/api/v1/organizations/${createdOrgId}/status`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ status: 'BAD_STATUS' });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('status');
    });

    // Cleanup created organization
    afterAll(async () => {
      if (createdOrgId) {
        await prisma.auditLog.deleteMany({
          where: { organizationId: createdOrgId },
        });
        await prisma.organization.deleteMany({
          where: { id: createdOrgId },
        });
      }
    });
  });

  // ── ORGANIZATION STATUS AUTH TESTS (20–24) ────────────────────────────────

  describe('Organization Status Enforcement', () => {
    let testOrgId = '';
    let testUserEmail = '';
    let testUserPassword = 'TestPassword123!';
    let testUserToken = '';

    beforeAll(async () => {
      // Create Organization
      const org = await prisma.organization.create({
        data: { name: 'Enforce Status Org', type: 'HOSPITAL', status: 'ACTIVE' },
      });
      testOrgId = org.id;
      createdOrgIds.push(org.id);

      // Create Active Doctor under this Org
      testUserEmail = `enforce_status_user_${Date.now()}@test.local`;
      const user = await prisma.user.create({
        data: {
          email: testUserEmail,
          passwordHash: await bcrypt.hash(testUserPassword, 10),
          firstName: 'Enforce',
          lastName: 'Doc',
          role: 'DOCTOR',
          status: 'ACTIVE',
          organizationId: testOrgId,
        },
      });
      createdUserIds.push(user.id);
      testUserToken = generateToken({
        sub: user.id,
        role: 'DOCTOR',
        organizationId: testOrgId,
      });
    });

    it('20. Organization-scoped ACTIVE user can authenticate', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: testUserEmail, password: testUserPassword });

      expect(res.status).toBe(200);
      expect(res.body.data.accessToken).toBeDefined();
    });

    it('21. User in INACTIVE organization cannot authenticate', async () => {
      // Toggle organization to INACTIVE
      await prisma.organization.update({
        where: { id: testOrgId },
        data: { status: 'INACTIVE' },
      });

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: testUserEmail, password: testUserPassword });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('Organization is inactive or suspended');
    });

    it('22. User in SUSPENDED organization cannot authenticate', async () => {
      // Toggle organization to SUSPENDED
      await prisma.organization.update({
        where: { id: testOrgId },
        data: { status: 'SUSPENDED' },
      });

      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: testUserEmail, password: testUserPassword });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('inactive or suspended');
    });

    it('23. Existing JWT stops working after organization becomes SUSPENDED', async () => {
      // Auth middleware checks organization on request. Check with organization set to SUSPENDED.
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${testUserToken}`);

      expect(res.status).toBe(401);
      expect(res.body.message).toContain('Organization is inactive or suspended');
    });

    it('24. Reactivating organization allows valid active users to authenticate again', async () => {
      // Set organization to ACTIVE
      await prisma.organization.update({
        where: { id: testOrgId },
        data: { status: 'ACTIVE' },
      });

      // Login succeeds again
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: testUserEmail, password: testUserPassword });
      expect(loginRes.status).toBe(200);

      // Access /me succeeds again
      const meRes = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${testUserToken}`);
      expect(meRes.status).toBe(200);
    });
  });

  // ── HOSPITAL ADMIN MANAGEMENT TESTS (25–34) ───────────────────────────────

  describe('Super Admin — Hospital Admin Management', () => {
    let createdAdminId = '';
    const tempAdminEmail = `temp_admin_${Date.now()}@test.local`;

    it('25. SUPER_ADMIN can create HOSPITAL_ADMIN', async () => {
      const res = await request(app)
        .post(`/api/v1/organizations/${orgAId}/admins`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          firstName: 'John',
          lastName: 'Doe',
          email: tempAdminEmail,
          password: 'SuperSecurePassword123!',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.admin.role).toBe('HOSPITAL_ADMIN');
      expect(res.body.data.admin.organizationId).toBe(orgAId);
      createdAdminId = res.body.data.admin.id;
      createdUserIds.push(createdAdminId);
    });

    it('26. Created admin password is hashed', async () => {
      const user = await prisma.user.findUnique({ where: { id: createdAdminId } });
      expect(user?.passwordHash).not.toBe('SuperSecurePassword123!');
      expect(user?.passwordHash.startsWith('$2')).toBe(true); // bcrypt signature
    });

    it('27. Created admin response does not expose passwordHash', async () => {
      const res = await request(app)
        .post(`/api/v1/organizations/${orgAId}/admins`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          firstName: 'Another',
          lastName: 'Admin',
          email: `another_${Date.now()}@test.local`,
          password: 'AnotherSuperSecurePassword123!',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.admin.passwordHash).toBeUndefined();
      createdUserIds.push(res.body.data.admin.id);
    });

    it('28. Duplicate email returns 409', async () => {
      const res = await request(app)
        .post(`/api/v1/organizations/${orgAId}/admins`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({
          firstName: 'Dup',
          lastName: 'Admin',
          email: tempAdminEmail,
          password: 'Password123!',
        });

      expect(res.status).toBe(409);
    });

    it('29. SUPER_ADMIN can list admins for organization', async () => {
      const res = await request(app)
        .get(`/api/v1/organizations/${orgAId}/admins`)
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.admins).toBeInstanceOf(Array);
      expect(res.body.data.admins.length).toBeGreaterThan(0);
    });

    it('30. SUPER_ADMIN can retrieve admin', async () => {
      const res = await request(app)
        .get(`/api/v1/organizations/${orgAId}/admins/${createdAdminId}`)
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.admin.id).toBe(createdAdminId);
    });

    it('31. SUPER_ADMIN can update admin profile', async () => {
      const res = await request(app)
        .patch(`/api/v1/organizations/${orgAId}/admins/${createdAdminId}`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ firstName: 'Johnny', lastName: 'DoeUpdated' });

      expect(res.status).toBe(200);
      expect(res.body.data.admin.firstName).toBe('Johnny');
      expect(res.body.data.admin.lastName).toBe('DoeUpdated');
    });

    it('32. SUPER_ADMIN can update admin status', async () => {
      const res = await request(app)
        .patch(`/api/v1/organizations/${orgAId}/admins/${createdAdminId}/status`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ status: 'SUSPENDED' });

      expect(res.status).toBe(200);
      expect(res.body.data.admin.status).toBe('SUSPENDED');
    });

    it('33. Admin query does not return DOCTOR users', async () => {
      // In org A we have doctorA (DOCTOR role)
      const res = await request(app)
        .get(`/api/v1/organizations/${orgAId}/admins`)
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(200);
      res.body.data.admins.forEach((admin: any) => {
        expect(admin.role).toBe('HOSPITAL_ADMIN');
        expect(admin.id).not.toBe(doctorAUserId);
      });
    });

    it('34. Admin endpoint cannot access admin belonging to another route organization', async () => {
      // Access Admin A (in Org A) using Org B path -> should return 404
      const res = await request(app)
        .get(`/api/v1/organizations/${orgBId}/admins/${createdAdminId}`)
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(404);
    });
  });

  // ── STAFF MANAGEMENT TESTS (35–49) ────────────────────────────────────────

  describe('Hospital Admin — Staff Management', () => {
    let createdStaffId = '';
    const tempStaffEmail = `staff_${Date.now()}@test.local`;

    it('35. HOSPITAL_ADMIN can create DOCTOR', async () => {
      const res = await request(app)
        .post('/api/v1/staff')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({
          firstName: 'New',
          lastName: 'Doc',
          email: tempStaffEmail,
          password: 'Password123!',
          role: 'DOCTOR',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.staff.role).toBe('DOCTOR');
      expect(res.body.data.staff.organizationId).toBe(orgAId);
      createdStaffId = res.body.data.staff.id;
      createdUserIds.push(createdStaffId);
    });

    it('36. HOSPITAL_ADMIN can create LAB_ASSISTANT', async () => {
      const res = await request(app)
        .post('/api/v1/staff')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({
          firstName: 'New',
          lastName: 'LabTech',
          email: `labtech_${Date.now()}@test.local`,
          password: 'Password123!',
          role: 'LAB_ASSISTANT',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.staff.role).toBe('LAB_ASSISTANT');
      createdUserIds.push(res.body.data.staff.id);
    });

    it('37. HOSPITAL_ADMIN cannot create SUPER_ADMIN', async () => {
      const res = await request(app)
        .post('/api/v1/staff')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({
          firstName: 'Hack',
          lastName: 'SA',
          email: `hacked_${Date.now()}@test.local`,
          password: 'Password123!',
          role: 'SUPER_ADMIN',
        });

      expect(res.status).toBe(400); // role enum validator block
    });

    it('38. HOSPITAL_ADMIN cannot create HOSPITAL_ADMIN', async () => {
      const res = await request(app)
        .post('/api/v1/staff')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({
          firstName: 'Hack',
          lastName: 'HA',
          email: `hacked_ha_${Date.now()}@test.local`,
          password: 'Password123!',
          role: 'HOSPITAL_ADMIN',
        });

      expect(res.status).toBe(400); // role enum validator block
    });

    it("39. Created staff belongs automatically to authenticated admin's organization", async () => {
      // Created user in test 35 belongs to Org A (which is adminAToken's org)
      expect(createdStaffId).toBeDefined();
      const staffUser = await prisma.user.findUnique({ where: { id: createdStaffId } });
      expect(staffUser?.organizationId).toBe(orgAId);
    });

    it('40. Client-provided organizationId cannot override authenticated organization', async () => {
      const res = await request(app)
        .post('/api/v1/staff')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({
          firstName: 'Tried',
          lastName: 'Override',
          email: `override_${Date.now()}@test.local`,
          password: 'Password123!',
          role: 'DOCTOR',
          organizationId: orgBId, // Tried to inject Org B
        });

      expect(res.status).toBe(201);
      expect(res.body.data.staff.organizationId).toBe(orgAId); // Stays Org A
      createdUserIds.push(res.body.data.staff.id);
    });

    it('41. Staff response does not expose passwordHash', async () => {
      // Check create response
      const res = await request(app)
        .post('/api/v1/staff')
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({
          firstName: 'Test',
          lastName: 'PasswordHash',
          email: `nohash_${Date.now()}@test.local`,
          password: 'Password123!',
          role: 'DOCTOR',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.staff.passwordHash).toBeUndefined();
      createdUserIds.push(res.body.data.staff.id);
    });

    it('42. HOSPITAL_ADMIN can list own organization staff', async () => {
      const res = await request(app)
        .get('/api/v1/staff')
        .set('Authorization', `Bearer ${adminAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.staff).toBeInstanceOf(Array);
      expect(res.body.data.staff.length).toBeGreaterThan(0);
    });

    it('43. Staff list excludes HOSPITAL_ADMIN users', async () => {
      const res = await request(app)
        .get('/api/v1/staff')
        .set('Authorization', `Bearer ${adminAToken}`);

      expect(res.status).toBe(200);
      res.body.data.staff.forEach((member: any) => {
        expect(member.role).not.toBe('HOSPITAL_ADMIN');
        expect(member.id).not.toBe(hospitalAdminAUserId);
      });
    });

    it('44. Staff list supports role filter', async () => {
      const res = await request(app)
        .get('/api/v1/staff?role=LAB_ASSISTANT')
        .set('Authorization', `Bearer ${adminAToken}`);

      expect(res.status).toBe(200);
      res.body.data.staff.forEach((member: any) => {
        expect(member.role).toBe('LAB_ASSISTANT');
      });
    });

    it('45. Staff list supports status filter', async () => {
      const res = await request(app)
        .get('/api/v1/staff?status=ACTIVE')
        .set('Authorization', `Bearer ${adminAToken}`);

      expect(res.status).toBe(200);
      res.body.data.staff.forEach((member: any) => {
        expect(member.status).toBe('ACTIVE');
      });
    });

    it('46. Staff list supports search', async () => {
      const res = await request(app)
        .get(`/api/v1/staff?search=${tempStaffEmail}`)
        .set('Authorization', `Bearer ${adminAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.staff.length).toBe(1);
      expect(res.body.data.staff[0].email).toBe(tempStaffEmail);
    });

    it('47. HOSPITAL_ADMIN can retrieve own organization staff member', async () => {
      const res = await request(app)
        .get(`/api/v1/staff/${createdStaffId}`)
        .set('Authorization', `Bearer ${adminAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.staff.id).toBe(createdStaffId);
    });

    it('48. HOSPITAL_ADMIN can update own organization staff profile', async () => {
      const res = await request(app)
        .patch(`/api/v1/staff/${createdStaffId}`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({ firstName: 'UpdatedFirstName', lastName: 'UpdatedLastName' });

      expect(res.status).toBe(200);
      expect(res.body.data.staff.firstName).toBe('UpdatedFirstName');
      expect(res.body.data.staff.lastName).toBe('UpdatedLastName');
    });

    it('49. HOSPITAL_ADMIN can update own organization staff status', async () => {
      const res = await request(app)
        .patch(`/api/v1/staff/${createdStaffId}/status`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({ status: 'SUSPENDED' });

      expect(res.status).toBe(200);
      expect(res.body.data.staff.status).toBe('SUSPENDED');
    });
  });

  // ── TENANT ISOLATION SECURITY TESTS (50–55) ───────────────────────────────

  describe('Multi-Tenant Isolation Security', () => {
    it('50. Organization A admin cannot list Organization B staff', async () => {
      // List staff returns Admin A's staff only, never B's staff
      const res = await request(app)
        .get('/api/v1/staff')
        .set('Authorization', `Bearer ${adminAToken}`);

      expect(res.status).toBe(200);
      res.body.data.staff.forEach((member: any) => {
        expect(member.organizationId).toBe(orgAId);
        expect(member.id).not.toBe(doctorBUserId); // Doctor B in Org B must not be visible
      });
    });

    it('51. Organization A admin cannot retrieve Organization B staff by known user ID', async () => {
      const res = await request(app)
        .get(`/api/v1/staff/${doctorBUserId}`)
        .set('Authorization', `Bearer ${adminAToken}`);

      expect(res.status).toBe(404); // Scoped database query shields presence and throws 404
    });

    it('52. Cross-tenant staff lookup returns 404 rather than 403', async () => {
      const res = await request(app)
        .get(`/api/v1/staff/${doctorBUserId}`)
        .set('Authorization', `Bearer ${adminAToken}`);

      expect(res.status).toBe(404); // Prevents cross-tenant existence enumeration
    });

    it('53. Organization A admin cannot update Organization B staff', async () => {
      const res = await request(app)
        .patch(`/api/v1/staff/${doctorBUserId}`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({ firstName: 'HackedName' });

      expect(res.status).toBe(404); // Safe scoping prevents patch and returns 404
      const doc = await prisma.user.findUnique({ where: { id: doctorBUserId } });
      expect(doc?.firstName).not.toBe('HackedName'); // Stays unmodified
    });

    it('54. Organization A admin cannot change Organization B staff status', async () => {
      const res = await request(app)
        .patch(`/api/v1/staff/${doctorBUserId}/status`)
        .set('Authorization', `Bearer ${adminAToken}`)
        .send({ status: 'SUSPENDED' });

      expect(res.status).toBe(404);
      const doc = await prisma.user.findUnique({ where: { id: doctorBUserId } });
      expect(doc?.status).toBe('ACTIVE'); // Stays active
    });

    it('55. organizationId query/body manipulation cannot bypass tenant isolation', async () => {
      // Try to list passing organizationId query param (if any middleware could be tricked)
      const res = await request(app)
        .get(`/api/v1/staff?organizationId=${orgBId}`)
        .set('Authorization', `Bearer ${adminAToken}`);

      expect(res.status).toBe(200);
      res.body.data.staff.forEach((member: any) => {
        expect(member.organizationId).toBe(orgAId); // Still locked to Org A
      });
    });
  });
});
