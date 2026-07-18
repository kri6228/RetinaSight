import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../app';
import prisma from '../lib/prisma';
import { generateToken } from '../utils/jwt';
import { CaseStatus } from '../generated/prisma/client';

describe('Case Management Phase 6A Tests', () => {
  const TEST_PASSWORD = 'TestPassword123!';
  let hashedPassword = '';

  // Clean-up targets
  const createdOrgIds: string[] = [];
  const createdUserIds: string[] = [];

  // Tokens
  let superAdminToken = '';
  let hospitalAdminAToken = '';
  let clinicAdminToken = '';
  let doctorAToken = '';
  let doctorA2Token = '';
  let doctorBToken = '';
  let labAssistantAToken = '';

  // IDs
  let orgAId = '';
  let orgBId = '';
  let doctorAId = '';
  let doctorA2Id = '';
  let doctorBId = '';
  let patientAId = '';
  let patientBId = '';

  // Case IDs for test evaluation
  let caseA1Id = '';
  let caseA2Id = '';
  let caseB1Id = '';

  beforeAll(async () => {
    hashedPassword = await bcrypt.hash(TEST_PASSWORD, 10);

    const uniqueEmail = (prefix: string) =>
      `${prefix}_${Date.now()}──${Math.random().toString(36).substring(7)}@test.local`;

    // 1. Create Organizations
    const orgA = await prisma.organization.create({
      data: { name: 'Hospital Alpha', type: 'HOSPITAL', status: 'ACTIVE' },
    });
    orgAId = orgA.id;
    createdOrgIds.push(orgAId);

    const orgB = await prisma.organization.create({
      data: { name: 'Clinic Beta', type: 'CLINIC', status: 'ACTIVE' },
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

    // Org A DOCTORS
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
    doctorAId = doctorA.id;
    createdUserIds.push(doctorAId);
    doctorAToken = generateToken({
      sub: doctorAId,
      role: 'DOCTOR',
      organizationId: orgAId,
    });

    const doctorA2 = await prisma.user.create({
      data: {
        email: uniqueEmail('doc_a2'),
        passwordHash: hashedPassword,
        firstName: 'Doctor',
        lastName: 'A2',
        role: 'DOCTOR',
        status: 'ACTIVE',
        organizationId: orgAId,
      },
    });
    doctorA2Id = doctorA2.id;
    createdUserIds.push(doctorA2Id);
    doctorA2Token = generateToken({
      sub: doctorA2Id,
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
    doctorBId = doctorB.id;
    createdUserIds.push(doctorBId);
    doctorBToken = generateToken({
      sub: doctorBId,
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

    // 3. Create Patients
    const patientA = await prisma.patient.create({
      data: {
        organizationId: orgAId,
        patientCode: 'ALP000001',
        firstName: 'Arthur',
        lastName: 'Dent',
        dateOfBirth: new Date('1970-01-01'),
        gender: 'MALE',
      },
    });
    patientAId = patientA.id;

    const patientB = await prisma.patient.create({
      data: {
        organizationId: orgBId,
        patientCode: 'BET000001',
        firstName: 'Ford',
        lastName: 'Prefect',
        dateOfBirth: new Date('1975-05-05'),
        gender: 'MALE',
      },
    });
    patientBId = patientB.id;
  });

  afterAll(async () => {
    // Delete patient cases (referential dependencies first)
    if (createdOrgIds.length > 0) {
      await prisma.patientCase.deleteMany({
        where: { organizationId: { in: createdOrgIds } },
      });
      // Delete patients
      await prisma.patient.deleteMany({
        where: { organizationId: { in: createdOrgIds } },
      });
    }

    // Delete users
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

  describe('Permissions & RBAC Checks', () => {
    it('1. SUPER_ADMIN is denied access to cases (403)', async () => {
      const res = await request(app)
        .get('/api/v1/cases')
        .set('Authorization', `Bearer ${superAdminToken}`);
      expect(res.status).toBe(403);
    });

    it('2. HOSPITAL_ADMIN is allowed to list cases, but cannot create (403)', async () => {
      const listRes = await request(app)
        .get('/api/v1/cases')
        .set('Authorization', `Bearer ${hospitalAdminAToken}`);
      expect(listRes.status).toBe(200);

      const createRes = await request(app)
        .post('/api/v1/cases')
        .set('Authorization', `Bearer ${hospitalAdminAToken}`)
        .send({ patientId: patientAId });
      expect(createRes.status).toBe(403);
    });

    it('3. DOCTOR and LAB_ASSISTANT can create cases (201)', async () => {
      // Lab Assistant A creates a case with no doctor assigned -> status PENDING
      const res1 = await request(app)
        .post('/api/v1/cases')
        .set('Authorization', `Bearer ${labAssistantAToken}`)
        .send({
          patientId: patientAId,
          clinicalReason: 'Routine retinopathy checkup',
          notes: 'Patient exhibits normal blood pressure',
        });

      expect(res1.status).toBe(201);
      expect(res1.body.data.case.id).toBeDefined();
      expect(res1.body.data.case.status).toBe('PENDING');
      expect(res1.body.data.case.assignedDoctorId).toBeNull();
      caseA1Id = res1.body.data.case.id;

      // Doctor A creates a case with no doctor assigned -> status ASSIGNED (due to auto-assignment)
      const resDoc = await request(app)
        .post('/api/v1/cases')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          patientId: patientAId,
          clinicalReason: 'Routine checkup by Doc',
        });
      expect(resDoc.status).toBe(201);
      expect(resDoc.body.data.case.status).toBe('ASSIGNED');
      expect(resDoc.body.data.case.assignedDoctorId).toBe(doctorAId);
      // Clean up temporary auto-assigned case to keep the case count at exactly 2
      await prisma.patientCase.delete({ where: { id: resDoc.body.data.case.id } });

      // Lab Assistant A creates a case with Doctor A assigned -> status ASSIGNED
      const res2 = await request(app)
        .post('/api/v1/cases')
        .set('Authorization', `Bearer ${labAssistantAToken}`)
        .send({
          patientId: patientAId,
          clinicalReason: 'Visual acuity loss',
          assignedDoctorId: doctorAId,
        });

      expect(res2.status).toBe(201);
      expect(res2.body.data.case.status).toBe('ASSIGNED');
      expect(res2.body.data.case.assignedDoctorId).toBe(doctorAId);
      caseA2Id = res2.body.data.case.id;
    });
  });

  describe('Case Creation Validations', () => {
    it('4. Rejects case creation for non-existent patient (400)', async () => {
      const nonexistentId = '00000000-0000-0000-0000-000000000000';
      const res = await request(app)
        .post('/api/v1/cases')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ patientId: nonexistentId });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Patient does not exist');
    });

    it('5. Rejects case creation for patient outside user organization (400)', async () => {
      // Doctor A tries to create a case for Patient B (Org B)
      const res = await request(app)
        .post('/api/v1/cases')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ patientId: patientBId });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Patient does not belong to your organization');
    });

    it('6. Rejects case creation with invalid assigned doctor role, organization, or status (400)', async () => {
      // 1. Assigning doctor outside organization
      const res1 = await request(app)
        .post('/api/v1/cases')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          patientId: patientAId,
          assignedDoctorId: doctorBId,
        });
      expect(res1.status).toBe(400);
      expect(res1.body.message).toContain('Assigned doctor does not exist in your organization');

      // 2. Assigning user who is not a doctor (e.g. Lab Assistant A in Org A)
      const labUser = await prisma.user.findFirst({
        where: {
          role: 'LAB_ASSISTANT',
          organizationId: orgAId,
        },
      });
      const res2 = await request(app)
        .post('/api/v1/cases')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          patientId: patientAId,
          assignedDoctorId: labUser?.id,
        });
      expect(res2.status).toBe(400);
      expect(res2.body.message).toContain('Assigned user must have DOCTOR role');

      // 3. Assigning INACTIVE doctor
      const inactiveDoc = await prisma.user.create({
        data: {
          email: `inactdoc_${Date.now()}@test.local`,
          passwordHash: hashedPassword,
          firstName: 'Inactive',
          lastName: 'Doc',
          role: 'DOCTOR',
          status: 'INACTIVE',
          organizationId: orgAId,
        },
      });
      createdUserIds.push(inactiveDoc.id);

      const res3 = await request(app)
        .post('/api/v1/cases')
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({
          patientId: patientAId,
          assignedDoctorId: inactiveDoc.id,
        });
      expect(res3.status).toBe(400);
      expect(res3.body.message).toContain('Assigned doctor must be ACTIVE');
    });
  });

  describe('Get Case details', () => {
    it('7. Returns patient and doctor summaries in payload, and excludes images', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseA2Id}`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.case.id).toBe(caseA2Id);
      expect(res.body.data.case.patient).toBeDefined();
      expect(res.body.data.case.patient.patientCode).toBe('ALP000001');
      expect(res.body.data.case.assignedDoctor).toBeDefined();
      expect(res.body.data.case.assignedDoctor.id).toBe(doctorAId);
      expect(res.body.data.case.images).toBeInstanceOf(Array); // prepared image metadata structure
    });

    it('8. Guard ID parameters using UUID format validator (400)', async () => {
      const res = await request(app)
        .get('/api/v1/cases/not-a-valid-uuid')
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Invalid case ID format');
    });
  });

  describe('Case Search, Filters & Listing', () => {
    it('9. Supports listing organization cases sorted newest first', async () => {
      const res = await request(app)
        .get('/api/v1/cases')
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.cases).toBeInstanceOf(Array);
      expect(res.body.data.cases.length).toBe(2);
      // Sorted newest first
      const time1 = new Date(res.body.data.cases[0].createdAt).getTime();
      const time2 = new Date(res.body.data.cases[1].createdAt).getTime();
      expect(time1).toBeGreaterThanOrEqual(time2);
    });

    it('10. Filters list by status, assignedDoctorId, or patientId', async () => {
      // Filter by PENDING
      const res1 = await request(app)
        .get(`/api/v1/cases?status=${CaseStatus.PENDING}`)
        .set('Authorization', `Bearer ${doctorAToken}`);
      expect(res1.body.data.cases.length).toBe(1);
      expect(res1.body.data.cases[0].id).toBe(caseA1Id);

      // Filter by assignedDoctorId
      const res2 = await request(app)
        .get(`/api/v1/cases?assignedDoctorId=${doctorAId}`)
        .set('Authorization', `Bearer ${doctorAToken}`);
      expect(res2.body.data.cases.length).toBe(1);
      expect(res2.body.data.cases[0].id).toBe(caseA2Id);
    });

    it('11. Searches cases by Patient Code, Patient name, or Doctor name', async () => {
      // Search by Patient Code
      const res1 = await request(app)
        .get('/api/v1/cases?search=ALP000001')
        .set('Authorization', `Bearer ${doctorAToken}`);
      expect(res1.body.data.cases.length).toBe(2);

      // Search by Doctor name
      const res2 = await request(app)
        .get('/api/v1/cases?search=A2')
        .set('Authorization', `Bearer ${doctorAToken}`);
      expect(res2.body.data.cases.length).toBe(0); // no doctor with last name A2 assigned yet
    });
  });

  describe('Update Case & Status Transitions', () => {
    it('12. Doctor can update own assigned case, but cannot update other doctor cases (403)', async () => {
      // Doctor A2 tries to update Case A2 (assigned to Doctor A) -> 403
      const res1 = await request(app)
        .patch(`/api/v1/cases/${caseA2Id}`)
        .set('Authorization', `Bearer ${doctorA2Token}`)
        .send({ notes: 'Doctor A2 notes' });
      expect(res1.status).toBe(403);
      expect(res1.body.message).toContain('Doctors can only update their own assigned cases');

      // Doctor A updates Case A2 successfully
      const res2 = await request(app)
        .patch(`/api/v1/cases/${caseA2Id}`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ notes: 'Updated notes by Doc A', clinicalReason: 'Severe retinopathy' });
      expect(res2.status).toBe(200);
      expect(res2.body.data.case.notes).toBe('Updated notes by Doc A');
    });

    it('13. Blocks status rollbacks (400)', async () => {
      // Current status is ASSIGNED. Attempting to set to PENDING -> 400
      const res = await request(app)
        .patch(`/api/v1/cases/${caseA2Id}`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ status: CaseStatus.PENDING });

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Cannot transition case status backwards');
    });

    it('14. Automatically transitions status PENDING -> ASSIGNED upon doctor assignment', async () => {
      // Case A1 is PENDING. Lab Assistant A assigns Doctor A2 to Case A1
      const res = await request(app)
        .patch(`/api/v1/cases/${caseA1Id}`)
        .set('Authorization', `Bearer ${labAssistantAToken}`)
        .send({ assignedDoctorId: doctorA2Id });

      expect(res.status).toBe(200);
      expect(res.body.data.case.status).toBe('ASSIGNED');
      expect(res.body.data.case.assignedDoctorId).toBe(doctorA2Id);
    });

    it('15. Lab Assistant is blocked from updating clinicalReason/notes/status after doctor is assigned (403)', async () => {
      // Case A1 now has Doctor A2 assigned. Lab Assistant tries to update clinicalReason -> 403
      const res = await request(app)
        .patch(`/api/v1/cases/${caseA1Id}`)
        .set('Authorization', `Bearer ${labAssistantAToken}`)
        .send({ clinicalReason: 'Trying to update' });

      expect(res.status).toBe(403);
      expect(res.body.message).toContain('Lab Assistants cannot update doctor-owned information after assignment');
    });

    it('16. Rejects empty patch update request (400)', async () => {
      const res = await request(app)
        .patch(`/api/v1/cases/${caseA2Id}`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({});

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Update body cannot be empty');
    });
  });

  describe('Multi-Tenant Isolation Security', () => {
    beforeAll(async () => {
      // Create Case B1 under Org B (Doctor B)
      const pc = await prisma.patientCase.create({
        data: {
          organizationId: orgBId,
          patientId: patientBId,
          assignedDoctorId: doctorBId,
          status: CaseStatus.ASSIGNED,
          clinicalReason: 'B Patient',
        },
      });
      caseB1Id = pc.id;
    });

    it('17. Doctor B cannot list cases of Org A', async () => {
      const res = await request(app)
        .get('/api/v1/cases')
        .set('Authorization', `Bearer ${doctorBToken}`);

      expect(res.status).toBe(200);
      // Only sees B's cases
      res.body.data.cases.forEach((c: any) => {
        expect(c.organizationId).toBe(orgBId);
        expect(c.id).not.toBe(caseA1Id);
        expect(c.id).not.toBe(caseA2Id);
      });
    });

    it('18. Cross-tenant Case retrieve returns 404', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseB1Id}`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain('Case not found');
    });

    it('19. Cross-tenant Case update returns 404', async () => {
      const res = await request(app)
        .patch(`/api/v1/cases/${caseB1Id}`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ notes: 'Malicious modification attempt' });

      expect(res.status).toBe(404);
      expect(res.body.message).toContain('Case not found');
    });
  });
});
