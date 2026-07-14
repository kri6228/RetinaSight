import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../app';
import prisma from '../lib/prisma';
import { generateToken } from '../utils/jwt';

describe('Authentication Phase 3 Tests', () => {
  const TEST_PASSWORD = 'TestSecurePassword123!';
  let hashedPassword = '';

  // Store created IDs for cleanup
  let organizationId: string | null = null;
  const createdUserIds: string[] = [];

  // Temporary test credentials / users
  let activeSuperAdminEmail = '';
  let activeDoctorEmail = '';
  let inactiveUserEmail = '';
  let suspendedUserEmail = '';
  let inconsistentSuperAdminEmail = '';
  let inconsistentDoctorEmail = '';

  beforeAll(async () => {
    hashedPassword = await bcrypt.hash(TEST_PASSWORD, 10);

    // Create a temporary organization for doctor tests
    const org = await prisma.organization.create({
      data: {
        name: 'Test Temp Organization',
        type: 'HOSPITAL',
        status: 'ACTIVE',
      },
    });
    organizationId = org.id;

    // Helper to generate a unique email
    const uniqueEmail = (prefix: string) => `${prefix}_${Date.now()}_${Math.random().toString(36).substring(7)}@test.local`;

    // 1. Active Super Admin
    activeSuperAdminEmail = uniqueEmail('active_super_admin');
    const user1 = await prisma.user.create({
      data: {
        email: activeSuperAdminEmail,
        passwordHash: hashedPassword,
        firstName: 'Active',
        lastName: 'SuperAdmin',
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
        organizationId: null,
      },
    });
    createdUserIds.push(user1.id);

    // 2. Active Doctor (linked to org)
    activeDoctorEmail = uniqueEmail('active_doctor');
    const user2 = await prisma.user.create({
      data: {
        email: activeDoctorEmail,
        passwordHash: hashedPassword,
        firstName: 'Active',
        lastName: 'Doctor',
        role: 'DOCTOR',
        status: 'ACTIVE',
        organizationId,
      },
    });
    createdUserIds.push(user2.id);

    // 3. Inactive Super Admin
    inactiveUserEmail = uniqueEmail('inactive_user');
    const user3 = await prisma.user.create({
      data: {
        email: inactiveUserEmail,
        passwordHash: hashedPassword,
        firstName: 'Inactive',
        lastName: 'User',
        role: 'SUPER_ADMIN',
        status: 'INACTIVE',
        organizationId: null,
      },
    });
    createdUserIds.push(user3.id);

    // 4. Suspended Doctor
    suspendedUserEmail = uniqueEmail('suspended_user');
    const user4 = await prisma.user.create({
      data: {
        email: suspendedUserEmail,
        passwordHash: hashedPassword,
        firstName: 'Suspended',
        lastName: 'User',
        role: 'DOCTOR',
        status: 'SUSPENDED',
        organizationId,
      },
    });
    createdUserIds.push(user4.id);

    // 5. Inconsistent Super Admin (with organizationId set)
    inconsistentSuperAdminEmail = uniqueEmail('inconsistent_super_admin');
    const user5 = await prisma.user.create({
      data: {
        email: inconsistentSuperAdminEmail,
        passwordHash: hashedPassword,
        firstName: 'Inconsistent',
        lastName: 'SuperAdmin',
        role: 'SUPER_ADMIN',
        status: 'ACTIVE',
        organizationId,
      },
    });
    createdUserIds.push(user5.id);

    // 6. Inconsistent Doctor (with organizationId = null)
    inconsistentDoctorEmail = uniqueEmail('inconsistent_doctor');
    const user6 = await prisma.user.create({
      data: {
        email: inconsistentDoctorEmail,
        passwordHash: hashedPassword,
        firstName: 'Inconsistent',
        lastName: 'Doctor',
        role: 'DOCTOR',
        status: 'ACTIVE',
        organizationId: null,
      },
    });
    createdUserIds.push(user6.id);
  });

  afterAll(async () => {
    // Delete temporary users
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({
        where: { id: { in: createdUserIds } },
      });
    }
    // Delete temporary organization
    if (organizationId) {
      await prisma.organization.delete({
        where: { id: organizationId },
      });
    }
  });

  describe('POST /api/v1/auth/login', () => {
    it('1. Valid Super Admin credentials return HTTP 200', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: activeSuperAdminEmail, password: TEST_PASSWORD });

      expect(res.status).toBe(200);
    });

    it('2. Response contains accessToken', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: activeSuperAdminEmail, password: TEST_PASSWORD });

      expect(res.body.success).toBe(true);
      expect(res.body.data).toBeDefined();
      expect(res.body.data.accessToken).toBeTypeOf('string');
    });

    it('3. Response user does not contain passwordHash', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: activeSuperAdminEmail, password: TEST_PASSWORD });

      expect(res.body.data.user.passwordHash).toBeUndefined();
      expect(res.body.data.user.email).toBe(activeSuperAdminEmail);
    });

    it('4. Wrong password returns HTTP 401', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: activeSuperAdminEmail, password: 'incorrect-password' });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid email or password');
    });

    it('5. Unknown email returns HTTP 401', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'nonexistent-email@test.local', password: TEST_PASSWORD });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toBe('Invalid email or password');
    });

    it('6. Wrong password and unknown email use the same safe message', async () => {
      const resWrongPassword = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: activeSuperAdminEmail, password: 'incorrect-password' });

      const resUnknownEmail = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'nonexistent-email@test.local', password: TEST_PASSWORD });

      expect(resWrongPassword.body.message).toBe(resUnknownEmail.body.message);
    });

    it('7. Missing email returns HTTP 400', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ password: TEST_PASSWORD });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Email is required');
    });

    it('8. Invalid email returns HTTP 400', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: 'not-an-email', password: TEST_PASSWORD });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Invalid email format');
    });

    it('9. Missing password returns HTTP 400', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: activeSuperAdminEmail });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('Password is required');
    });
  });

  describe('Authentication Middleware / GET /api/v1/auth/me', () => {
    it('10. Valid token can access GET /api/v1/auth/me', async () => {
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: activeSuperAdminEmail, password: TEST_PASSWORD });

      const token = loginRes.body.data.accessToken;

      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.user.email).toBe(activeSuperAdminEmail);
    });

    it('11. Missing token returns HTTP 401', async () => {
      const res = await request(app).get('/api/v1/auth/me');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('12. Malformed Authorization header returns HTTP 401', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'BearerNoToken');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('13. Invalid token returns HTTP 401', async () => {
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer invalidtokenvaluehere');

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
    });

    it('14. Expired/Fake token returns HTTP 401', async () => {
      // Simulate expired token or bad token structure
      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ.invalid-sig');

      expect(res.status).toBe(401);
    });

    it('15. Response does not contain passwordHash', async () => {
      const loginRes = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: activeSuperAdminEmail, password: TEST_PASSWORD });

      const token = loginRes.body.data.accessToken;

      const res = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`);

      expect(res.body.data.user.passwordHash).toBeUndefined();
    });
  });

  describe('Account Status Restrictions', () => {
    it('16. INACTIVE user cannot log in', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: inactiveUserEmail, password: TEST_PASSWORD });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('inactive or suspended');
    });

    it('17. SUSPENDED user cannot log in', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: suspendedUserEmail, password: TEST_PASSWORD });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('inactive or suspended');
    });

    it('18. A user deactivated after token issuance cannot access /auth/me', async () => {
      // Create user
      const tempEmail = `temp_deactivate_${Date.now()}@test.local`;
      const tempUser = await prisma.user.create({
        data: {
          email: tempEmail,
          passwordHash: hashedPassword,
          firstName: 'Temp',
          lastName: 'User',
          role: 'SUPER_ADMIN',
          status: 'ACTIVE',
          organizationId: null,
        },
      });

      // Generate token
      const token = generateToken({
        sub: tempUser.id,
        role: tempUser.role,
        organizationId: tempUser.organizationId,
      });

      // Access /auth/me -> should succeed
      const resBefore = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(resBefore.status).toBe(200);

      // Deactivate user in PostgreSQL
      await prisma.user.update({
        where: { id: tempUser.id },
        data: { status: 'INACTIVE' },
      });

      // Access /auth/me -> should be rejected immediately because middleware queries DB
      const resAfter = await request(app)
        .get('/api/v1/auth/me')
        .set('Authorization', `Bearer ${token}`);
      expect(resAfter.status).toBe(401);
      expect(resAfter.body.message).toContain('inactive or suspended');

      // Cleanup
      await prisma.user.delete({ where: { id: tempUser.id } });
    });
  });

  describe('Organization/Role Invariant Constraints', () => {
    it('19. SUPER_ADMIN with non-null organizationId is rejected during login', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: inconsistentSuperAdminEmail, password: TEST_PASSWORD });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('configuration mismatch');
    });

    it('20. Non-SUPER_ADMIN with null organizationId is rejected during login', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({ email: inconsistentDoctorEmail, password: TEST_PASSWORD });

      expect(res.status).toBe(403);
      expect(res.body.success).toBe(false);
      expect(res.body.message).toContain('configuration mismatch');
    });
  });
});
