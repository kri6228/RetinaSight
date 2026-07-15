import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../app';
import prisma from '../lib/prisma';
import { generateToken } from '../utils/jwt';
import { CaseStatus } from '../generated/prisma/client';

describe('Medical Image Management Phase 6B Tests', () => {
  const TEST_PASSWORD = 'TestPassword123!';
  let hashedPassword = '';

  // Clean-up targets
  const createdOrgIds: string[] = [];
  const createdUserIds: string[] = [];

  // Tokens
  let superAdminToken = '';
  let hospitalAdminAToken = '';
  let doctorAToken = '';
  let doctorBToken = '';
  let labAssistantAToken = '';

  // IDs
  let orgAId = '';
  let orgBId = '';
  let doctorAId = '';
  let doctorBId = '';
  let patientAId = '';
  let patientBId = '';
  let caseAId = '';
  let caseBId = '';

  // Mock buffers
  const smallJpgBuffer = Buffer.from('\xff\xd8\xff\xe0\x00\x10JFIF\x00\x01\x01\x01\x00`\x00`\x00\x00\xff\xdb\x00C...', 'binary');
  const smallPngBuffer = Buffer.from('\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR...', 'binary');
  const txtBuffer = Buffer.from('this-is-not-an-image', 'binary');
  const oversizedBuffer = Buffer.alloc(11 * 1024 * 1024); // 11 MB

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
    doctorAId = doctorA.id;
    createdUserIds.push(doctorAId);
    doctorAToken = generateToken({
      sub: doctorAId,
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

    // 4. Create Cases
    const caseA = await prisma.patientCase.create({
      data: {
        organizationId: orgAId,
        patientId: patientAId,
        assignedDoctorId: doctorAId,
        status: CaseStatus.ASSIGNED,
      },
    });
    caseAId = caseA.id;

    const caseB = await prisma.patientCase.create({
      data: {
        organizationId: orgBId,
        patientId: patientBId,
        assignedDoctorId: doctorBId,
        status: CaseStatus.ASSIGNED,
      },
    });
    caseBId = caseB.id;
  });

  afterAll(async () => {
    // Delete images (cascade references first)
    if (createdOrgIds.length > 0) {
      await prisma.medicalImage.deleteMany({
        where: { case: { organizationId: { in: createdOrgIds } } },
      });
      // Delete cases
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
    it('1. SUPER_ADMIN is denied access to upload (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseAId}/image`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .attach('image', smallJpgBuffer, 'retina.jpg');

      expect(res.status).toBe(403);
    });

    it('2. HOSPITAL_ADMIN is denied upload (403) but allowed to view case metadata', async () => {
      const uploadRes = await request(app)
        .post(`/api/v1/cases/${caseAId}/image`)
        .set('Authorization', `Bearer ${hospitalAdminAToken}`)
        .attach('image', smallJpgBuffer, 'retina.jpg');
      expect(uploadRes.status).toBe(403);

      const viewRes = await request(app)
        .get(`/api/v1/cases/${caseAId}`)
        .set('Authorization', `Bearer ${hospitalAdminAToken}`);
      expect(viewRes.status).toBe(200);
      expect(viewRes.body.data.case.images).toBeInstanceOf(Array);
    });

    it('3. DOCTOR and LAB_ASSISTANT are allowed to upload retinal images (201)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseAId}/image`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .attach('image', smallJpgBuffer, 'retina.jpg');

      expect(res.status).toBe(201);
      expect(res.body.data.image.imageId).toBeDefined();
      expect(res.body.data.image.mimeType).toBe('image/jpeg');
      expect(res.body.data.image.fileName).toBe('retina.jpg');
      expect(res.body.data.image.type).toBe('RAW');

      // Verify case status transitioned automatically to READY_FOR_PREDICTION
      const updatedCase = await prisma.patientCase.findUnique({ where: { id: caseAId } });
      expect(updatedCase?.status).toBe(CaseStatus.READY_FOR_PREDICTION);
    });
  });

  describe('Image File Filters & Validations', () => {
    it('4. Rejects invalid MIME types (e.g. text/plain, zip) (400)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseAId}/image`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .attach('image', txtBuffer, 'fake.txt');

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Invalid file type');
    });

    it('5. Rejects oversized image uploads (> 10MB) (400)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseAId}/image`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .attach('image', oversizedBuffer, 'huge.jpg');

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Image file size must not exceed 10 MB');
    });
  });

  describe('RAW Image Overwrite Rules', () => {
    it('6. Re-uploading a RAW image replaces the existing one without duplicate key conflicts (201)', async () => {
      // Current image in DB
      const initialImage = await prisma.medicalImage.findUnique({
        where: { caseId_type: { caseId: caseAId, type: 'RAW' } },
      });
      expect(initialImage).toBeDefined();

      // Upload replacement (PNG format)
      const res = await request(app)
        .post(`/api/v1/cases/${caseAId}/image`)
        .set('Authorization', `Bearer ${labAssistantAToken}`)
        .attach('image', smallPngBuffer, 'new_retina.png');

      expect(res.status).toBe(201);
      expect(res.body.data.image.mimeType).toBe('image/png');
      expect(res.body.data.image.fileName).toBe('new_retina.png');

      // Confirm only one RAW record exists
      const totalImages = await prisma.medicalImage.count({
        where: { caseId: caseAId, type: 'RAW' },
      });
      expect(totalImages).toBe(1);

      // Confirm DB record buffer changed
      const currentImage = await prisma.medicalImage.findUnique({
        where: { caseId_type: { caseId: caseAId, type: 'RAW' } },
      });
      expect(currentImage?.id).toBe(initialImage?.id); // ID is kept (updated in place)
      expect(currentImage?.fileName).toBe('new_retina.png'); // name updated
      expect(currentImage?.mimeType).toBe('image/png'); // mime type updated
    });
  });

  describe('Binary Image Retrieval', () => {
    it('7. Streams the raw binary image bytes back with correct Content-Type', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseAId}/image`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .buffer()
        .parse((res, callback) => {
          res.setEncoding('binary');
          let data = '';
          res.on('data', (chunk) => {
            data += chunk;
          });
          res.on('end', () => {
            callback(null, Buffer.from(data, 'binary'));
          });
        });

      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toContain('image/png');
      expect(res.body).toBeInstanceOf(Buffer);
      expect(res.body.length).toBe(smallPngBuffer.length);
    });

    it('8. Throws 404 if image does not exist for the case', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseBId}/image`)
        .set('Authorization', `Bearer ${doctorBToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain('Retinal image not found');
    });
  });

  describe('Case Details Metadata Payload', () => {
    it('9. GET /cases/:caseId exposes clean metadata only and hides raw buffer data', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseAId}`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data.case.images).toBeInstanceOf(Array);
      expect(res.body.data.case.images.length).toBe(1);

      const metadata = res.body.data.case.images[0];
      expect(metadata.imageId).toBeDefined();
      expect(metadata.mimeType).toBe('image/png');
      expect(metadata.fileName).toBe('new_retina.png');
      expect(metadata.fileSize).toBe(smallPngBuffer.length);
      expect(metadata.uploadedAt).toBeDefined();
      expect(metadata.type).toBe('RAW');
      expect(metadata.data).toBeUndefined(); // no raw buffer returned
    });
  });

  describe('Multi-Tenant Isolation Security', () => {
    it('10. Doctor B from Clinic Beta cannot upload an image to Hospital Alpha case (404)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseAId}/image`)
        .set('Authorization', `Bearer ${doctorBToken}`)
        .attach('image', smallJpgBuffer, 'hack.jpg');

      expect(res.status).toBe(404);
      expect(res.body.message).toContain('Case not found');
    });

    it('11. Doctor B from Clinic Beta cannot retrieve Hospital Alpha case image (404)', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseAId}/image`)
        .set('Authorization', `Bearer ${doctorBToken}`);

      expect(res.status).toBe(404);
      expect(res.body.message).toContain('Case not found');
    });
  });
});
