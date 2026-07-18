import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../app';
import prisma from '../lib/prisma';
import { UserRole, CaseStatus, MedicalImageType } from '../generated/prisma/client';
import { generateToken } from '../utils/jwt';

const TEST_PASSWORD = 'password123';

describe('AI Inference Prediction Phase 7 Integration Tests', () => {
  let hashedPassword = '';
  
  // Tokens
  let superAdminToken = '';
  let orgAAdminToken = '';
  let doctorAToken = '';
  let doctorBToken = '';
  let labAssistantAToken = '';

  // Organization IDs
  let orgAId = '';
  let orgBId = '';

  // Patient IDs
  let patientAId = '';
  let patientBId = '';

  // Case IDs
  let caseAId = '';
  let caseBId = '';
  let caseCId = ''; // Case with wrong status

  // Mock preprocessed & gradcam base64 string images
  const mockBase64Img = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';

  beforeAll(async () => {
    hashedPassword = await bcrypt.hash(TEST_PASSWORD, 10);
    const uniqueEmail = (prefix: string) =>
      `${prefix}_${Date.now()}_${Math.random().toString(36).substring(7)}@test.local`;

    // 1. Create Organizations
    const orgA = await prisma.organization.create({
      data: { name: 'Hospital Org A', type: 'HOSPITAL', status: 'ACTIVE' },
    });
    orgAId = orgA.id;

    const orgB = await prisma.organization.create({
      data: { name: 'Clinic Org B', type: 'CLINIC', status: 'ACTIVE' },
    });
    orgBId = orgB.id;

    // 2. Create Users & generate tokens
    const superAdmin = await prisma.user.create({
      data: {
        firstName: 'Super',
        lastName: 'Admin',
        email: uniqueEmail('super'),
        passwordHash: hashedPassword,
        role: UserRole.SUPER_ADMIN,
      },
    });
    superAdminToken = generateToken({ sub: superAdmin.id, role: superAdmin.role, organizationId: null });

    const orgAAdmin = await prisma.user.create({
      data: {
        organizationId: orgAId,
        firstName: 'Admin',
        lastName: 'A',
        email: uniqueEmail('admin_a'),
        passwordHash: hashedPassword,
        role: UserRole.HOSPITAL_ADMIN,
      },
    });
    orgAAdminToken = generateToken({ sub: orgAAdmin.id, role: orgAAdmin.role, organizationId: orgAAdmin.organizationId });

    const doctorA = await prisma.user.create({
      data: {
        organizationId: orgAId,
        firstName: 'Doctor',
        lastName: 'A',
        email: uniqueEmail('doc_a'),
        passwordHash: hashedPassword,
        role: UserRole.DOCTOR,
      },
    });
    doctorAToken = generateToken({ sub: doctorA.id, role: doctorA.role, organizationId: doctorA.organizationId });

    const doctorB = await prisma.user.create({
      data: {
        organizationId: orgBId,
        firstName: 'Doctor',
        lastName: 'B',
        email: uniqueEmail('doc_b'),
        passwordHash: hashedPassword,
        role: UserRole.DOCTOR,
      },
    });
    doctorBToken = generateToken({ sub: doctorB.id, role: doctorB.role, organizationId: doctorB.organizationId });

    const labAssistantA = await prisma.user.create({
      data: {
        organizationId: orgAId,
        firstName: 'Lab',
        lastName: 'A',
        email: uniqueEmail('lab_a'),
        passwordHash: hashedPassword,
        role: UserRole.LAB_ASSISTANT,
      },
    });
    labAssistantAToken = generateToken({ sub: labAssistantA.id, role: labAssistantA.role, organizationId: labAssistantA.organizationId });

    // 3. Create Patients
    const patientA = await prisma.patient.create({
      data: {
        organizationId: orgAId,
        patientCode: 'PAT0001A',
        firstName: 'Patient',
        lastName: 'A',
      },
    });
    patientAId = patientA.id;

    const patientB = await prisma.patient.create({
      data: {
        organizationId: orgBId,
        patientCode: 'PAT0001B',
        firstName: 'Patient',
        lastName: 'B',
      },
    });
    patientBId = patientB.id;

    // 4. Create Cases
    // Case A: Org A, ready for prediction (has RAW image)
    const caseA = await prisma.patientCase.create({
      data: {
        organizationId: orgAId,
        patientId: patientAId,
        createdById: labAssistantA.id,
        status: CaseStatus.READY_FOR_PREDICTION,
      },
    });
    caseAId = caseA.id;

    await prisma.medicalImage.create({
      data: {
        caseId: caseAId,
        uploadedById: labAssistantA.id,
        type: MedicalImageType.RAW,
        data: Buffer.from('raw-image-bytes-mock-data-123'),
        mimeType: 'image/png',
        fileName: 'retina_a.png',
        fileSize: 30,
      },
    });

    // Case B: Org B, ready for prediction (has RAW image)
    const caseB = await prisma.patientCase.create({
      data: {
        organizationId: orgBId,
        patientId: patientBId,
        createdById: doctorB.id,
        status: CaseStatus.READY_FOR_PREDICTION,
      },
    });
    caseBId = caseB.id;

    await prisma.medicalImage.create({
      data: {
        caseId: caseBId,
        uploadedById: doctorB.id,
        type: MedicalImageType.RAW,
        data: Buffer.from('raw-image-bytes-mock-data-456'),
        mimeType: 'image/png',
        fileName: 'retina_b.png',
        fileSize: 30,
      },
    });

    // Case C: Org A, wrong status (PENDING, no RAW image)
    const caseC = await prisma.patientCase.create({
      data: {
        organizationId: orgAId,
        patientId: patientAId,
        createdById: labAssistantA.id,
        status: CaseStatus.PENDING,
      },
    });
    caseCId = caseC.id;
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('RBAC & Permissions Check', () => {
    it('1. DOCTOR is allowed to trigger prediction', async () => {
      // Mock global fetch to return 200 with prediction payload
      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          predicted_class: 1,
          prediction: 'Mild',
          confidence: 0.95,
          probabilities: { No_DR: 0.05, Mild: 0.95, Moderate: 0.0, Severe: 0.0, Proliferate_DR: 0.0 },
          model_version: 'efficientnet_b0_best.pt',
          processing_time_ms: 150,
          preprocessed_image: mockBase64Img,
          gradcam_image: mockBase64Img,
        }),
      } as Response);

      const res = await request(app)
        .post(`/api/v1/cases/${caseAId}/predict`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.prediction.prediction).toBe('Mild');
      expect(fetchSpy).toHaveBeenCalled();
    });

    it('2. LAB_ASSISTANT is blocked from triggering prediction (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseBId}/predict`)
        .set('Authorization', `Bearer ${labAssistantAToken}`);

      expect(res.status).toBe(403);
    });

    it('3. HOSPITAL_ADMIN is blocked from triggering prediction (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseBId}/predict`)
        .set('Authorization', `Bearer ${orgAAdminToken}`);

      expect(res.status).toBe(403);
    });

    it('4. SUPER_ADMIN is blocked from triggering prediction (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseBId}/predict`)
        .set('Authorization', `Bearer ${superAdminToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe('Validation & Edge Cases', () => {
    it('5. Rejects prediction trigger if Case lacks a RAW image (400)', async () => {
      // Setup a new case that is READY_FOR_PREDICTION but missing RAW image
      const emptyCase = await prisma.patientCase.create({
        data: {
          organizationId: orgAId,
          patientId: patientAId,
          status: CaseStatus.READY_FOR_PREDICTION,
        },
      });

      const res = await request(app)
        .post(`/api/v1/cases/${emptyCase.id}/predict`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('RAW retina scan is missing');
    });

    it('6. Rejects prediction trigger if Case is in wrong status (400)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseCId}/predict`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Case is not ready for prediction');
    });

    it('7. Rejects prediction trigger if case already has a prediction (400)', async () => {
      // Case A already had a successful prediction in Test 1.
      const res = await request(app)
        .post(`/api/v1/cases/${caseAId}/predict`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(400);
      expect(res.body.message).toContain('Prediction already exists');
    });
  });

  describe('Multi-Tenant Isolation Security', () => {
    it('8. Cross-tenant trigger returns 404 (Doctor B cannot predict Org A Case)', async () => {
      // Create a fresh Case D in Org A
      const caseD = await prisma.patientCase.create({
        data: {
          organizationId: orgAId,
          patientId: patientAId,
          status: CaseStatus.READY_FOR_PREDICTION,
        },
      });
      await prisma.medicalImage.create({
        data: {
          caseId: caseD.id,
          type: MedicalImageType.RAW,
          data: Buffer.from('raw'),
          mimeType: 'image/png',
          fileName: 'retina.png',
          fileSize: 3,
        },
      });

      const res = await request(app)
        .post(`/api/v1/cases/${caseD.id}/predict`)
        .set('Authorization', `Bearer ${doctorBToken}`); // Doctor B is Org B

      expect(res.status).toBe(404);
      expect(res.body.message).toContain('Case not found');
    });
  });

  describe('FastAPI Connection Failure & Timeout Handling', () => {
    it('9. Handles FastAPI Connection Failure cleanly (502)', async () => {
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(new Error('Connection refused'));

      const res = await request(app)
        .post(`/api/v1/cases/${caseBId}/predict`)
        .set('Authorization', `Bearer ${doctorBToken}`);

      expect(res.status).toBe(502);
      expect(res.body.message).toContain('Failed to communicate with AI inference service');
    });

    it('10. Handles FastAPI Timeout signals cleanly (504)', async () => {
      const abortError = new Error('The user aborted a request.');
      abortError.name = 'AbortError';
      vi.spyOn(globalThis, 'fetch').mockRejectedValue(abortError);

      const res = await request(app)
        .post(`/api/v1/cases/${caseBId}/predict`)
        .set('Authorization', `Bearer ${doctorBToken}`);

      expect(res.status).toBe(504);
      expect(res.body.message).toContain('request timed out');
    });
  });

  describe('Database State Integrity Verification', () => {
    it('11. Successful prediction correctly updates case status and writes prediction + preprocessed + gradcam rows', async () => {
      // Mock global fetch to return 200 with prediction payload
      const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          predicted_class: 2,
          prediction: 'Moderate',
          confidence: 0.88,
          probabilities: { No_DR: 0.02, Mild: 0.10, Moderate: 0.88, Severe: 0.0, Proliferate_DR: 0.0 },
          model_version: 'efficientnet_b0_best.pt',
          processing_time_ms: 180,
          preprocessed_image: mockBase64Img,
          gradcam_image: mockBase64Img,
        }),
      } as Response);

      const res = await request(app)
        .post(`/api/v1/cases/${caseBId}/predict`)
        .set('Authorization', `Bearer ${doctorBToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(fetchSpy).toHaveBeenCalled();

      // Verify Case Status transitioned to PREDICTED
      const updatedCase = await prisma.patientCase.findUnique({
        where: { id: caseBId },
        include: {
          prediction: true,
          medicalImages: true,
        },
      });

      expect(updatedCase?.status).toBe(CaseStatus.PREDICTED);

      // Verify Prediction row exists with correct metrics
      expect(updatedCase?.prediction).not.toBeNull();
      expect(updatedCase?.prediction?.prediction).toBe('Moderate');
      expect(updatedCase?.prediction?.confidence).toBe(0.88);
      expect(updatedCase?.prediction?.processingTime).toBe(180);

      // Verify Preprocessed & Grad-CAM images were created
      const prepImg = updatedCase?.medicalImages.find(
        (img) => img.type === MedicalImageType.PREPROCESSED
      );
      const gradcamImg = updatedCase?.medicalImages.find(
        (img) => img.type === MedicalImageType.GRADCAM
      );

      expect(prepImg).toBeDefined();
      expect(gradcamImg).toBeDefined();
      expect(prepImg?.mimeType).toBe('image/png');
      expect(gradcamImg?.mimeType).toBe('image/png');
    });
  });
});
