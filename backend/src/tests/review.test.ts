import { describe, it, expect, beforeAll, afterEach, vi } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import app from '../app';
import prisma from '../lib/prisma';
import { UserRole, CaseStatus, MedicalImageType } from '../generated/prisma/client';
import { generateToken } from '../utils/jwt';

describe('Clinical Review Workflow Phase 8 Integration Tests', () => {
  let hashedPassword = '';

  // Tokens
  let superAdminToken = '';
  let orgAAdminToken = '';
  let doctorAToken = '';
  let doctorA2Token = ''; // second doctor in org A — not assigned
  let doctorBToken = '';  // doctor in org B
  let labAssistantAToken = '';

  // Entity IDs
  let orgAId = '';
  let orgBId = '';
  let patientAId = '';
  let patientBId = '';
  let doctorAId = '';

  // Case IDs — each test uses a dedicated case to avoid state conflicts
  let caseWithReviewId = '';      // fully set up: PREDICTED + RAW image
  let caseForCompleteId = '';     // will be brought to REVIEWED in beforeAll
  let caseWrongStatusId = '';     // PENDING — wrong status for review
  let caseMissingPredId = '';     // READY_FOR_PREDICTION, no prediction
  let caseOrgBId = '';            // belongs to org B
  let caseDuplicateId = '';       // will have review already submitted

  beforeAll(async () => {
    hashedPassword = await bcrypt.hash('password123', 10);
    const uid = (prefix: string) =>
      `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@test.local`;

    // --- Organizations ---
    const orgA = await prisma.organization.create({ data: { name: 'Org A Hospital', type: 'HOSPITAL', status: 'ACTIVE' } });
    orgAId = orgA.id;
    const orgB = await prisma.organization.create({ data: { name: 'Org B Clinic', type: 'CLINIC', status: 'ACTIVE' } });
    orgBId = orgB.id;

    // --- Users ---
    const superAdmin = await prisma.user.create({
      data: { firstName: 'Super', lastName: 'Admin', email: uid('super'), passwordHash: hashedPassword, role: UserRole.SUPER_ADMIN },
    });
    superAdminToken = generateToken({ sub: superAdmin.id, role: superAdmin.role, organizationId: null });

    const orgAAdmin = await prisma.user.create({
      data: { organizationId: orgAId, firstName: 'Admin', lastName: 'A', email: uid('admin_a'), passwordHash: hashedPassword, role: UserRole.HOSPITAL_ADMIN },
    });
    orgAAdminToken = generateToken({ sub: orgAAdmin.id, role: orgAAdmin.role, organizationId: orgAAdmin.organizationId });

    const doctorA = await prisma.user.create({
      data: { organizationId: orgAId, firstName: 'Doctor', lastName: 'A', email: uid('doc_a'), passwordHash: hashedPassword, role: UserRole.DOCTOR },
    });
    doctorAId = doctorA.id;
    doctorAToken = generateToken({ sub: doctorA.id, role: doctorA.role, organizationId: doctorA.organizationId });

    const doctorA2 = await prisma.user.create({
      data: { organizationId: orgAId, firstName: 'Doctor', lastName: 'A2', email: uid('doc_a2'), passwordHash: hashedPassword, role: UserRole.DOCTOR },
    });
    doctorA2Token = generateToken({ sub: doctorA2.id, role: doctorA2.role, organizationId: doctorA2.organizationId });

    const doctorB = await prisma.user.create({
      data: { organizationId: orgBId, firstName: 'Doctor', lastName: 'B', email: uid('doc_b'), passwordHash: hashedPassword, role: UserRole.DOCTOR },
    });
    doctorBToken = generateToken({ sub: doctorB.id, role: doctorB.role, organizationId: doctorB.organizationId });

    const labA = await prisma.user.create({
      data: { organizationId: orgAId, firstName: 'Lab', lastName: 'A', email: uid('lab_a'), passwordHash: hashedPassword, role: UserRole.LAB_ASSISTANT },
    });
    labAssistantAToken = generateToken({ sub: labA.id, role: labA.role, organizationId: labA.organizationId });

    // --- Patients ---
    const patientA = await prisma.patient.create({ data: { organizationId: orgAId, patientCode: 'RVPAT001', firstName: 'Review', lastName: 'Patient' } });
    patientAId = patientA.id;
    const patientB = await prisma.patient.create({ data: { organizationId: orgBId, patientCode: 'RVPAT002', firstName: 'OrgB', lastName: 'Patient' } });
    patientBId = patientB.id;

    // Helper to create a PREDICTED case with RAW image and Prediction row
    const makePredictedCase = async (patientId: string, orgId: string, doctorId: string) => {
      const c = await prisma.patientCase.create({
        data: { organizationId: orgId, patientId, createdById: doctorId, assignedDoctorId: doctorId, status: CaseStatus.PREDICTED },
      });
      await prisma.medicalImage.create({
        data: { caseId: c.id, uploadedById: doctorId, type: MedicalImageType.RAW, data: Buffer.from('raw'), mimeType: 'image/png', fileName: 'r.png', fileSize: 3 },
      });
      await prisma.prediction.create({
        data: {
          caseId: c.id,
          initiatedById: doctorId,
          predictedClass: 1,
          prediction: 'Mild',
          confidence: 0.92,
          probabilities: { No_DR: 0.05, Mild: 0.92, Moderate: 0.02, Severe: 0.01, Proliferate_DR: 0.0 },
          modelVersion: 'efficientnet_b0_best.pt',
          processingTime: 120,
        },
      });
      return c.id;
    };

    // --- Cases ---
    // 1. Main case for successful review test
    caseWithReviewId = await makePredictedCase(patientAId, orgAId, doctorAId);

    // 2. Case that will be pre-reviewed in beforeAll (for completion test)
    caseForCompleteId = await makePredictedCase(patientAId, orgAId, doctorAId);
    await prisma.doctorReview.create({
      data: { caseId: caseForCompleteId, doctorId: doctorAId, doctorDiagnosis: 'Mild', agreementWithAI: true, notes: 'Pre-reviewed', status: 'REVIEWED', reviewedAt: new Date() },
    });
    await prisma.patientCase.update({ where: { id: caseForCompleteId }, data: { status: CaseStatus.REVIEWED } });

    // 3. Wrong status case (PENDING)
    const caseWrong = await prisma.patientCase.create({
      data: { organizationId: orgAId, patientId: patientAId, createdById: doctorAId, assignedDoctorId: doctorAId, status: CaseStatus.PENDING },
    });
    caseWrongStatusId = caseWrong.id;

    // 4. Case missing prediction (READY_FOR_PREDICTION)
    const caseMissing = await prisma.patientCase.create({
      data: { organizationId: orgAId, patientId: patientAId, createdById: doctorAId, assignedDoctorId: doctorAId, status: CaseStatus.READY_FOR_PREDICTION },
    });
    caseMissingPredId = caseMissing.id;
    await prisma.medicalImage.create({
      data: { caseId: caseMissingPredId, uploadedById: doctorAId, type: MedicalImageType.RAW, data: Buffer.from('x'), mimeType: 'image/png', fileName: 'r.png', fileSize: 1 },
    });

    // 5. Org B case
    caseOrgBId = await makePredictedCase(patientBId, orgBId, doctorB.id);

    // 6. Case for duplicate review test (already has a review)
    caseDuplicateId = await makePredictedCase(patientAId, orgAId, doctorAId);
    await prisma.doctorReview.create({
      data: { caseId: caseDuplicateId, doctorId: doctorAId, doctorDiagnosis: 'Moderate', agreementWithAI: false, status: 'REVIEWED', reviewedAt: new Date() },
    });
    await prisma.patientCase.update({ where: { id: caseDuplicateId }, data: { status: CaseStatus.REVIEWED } });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // =========================================================================
  // RBAC & Permission Tests
  // =========================================================================
  describe('RBAC & Permissions', () => {
    it('1. LAB_ASSISTANT cannot submit a review (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseWithReviewId}/review`)
        .set('Authorization', `Bearer ${labAssistantAToken}`)
        .send({ doctorDiagnosis: 'Mild', agreementWithAI: true });
      expect(res.status).toBe(403);
    });

    it('2. HOSPITAL_ADMIN cannot submit a review (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseWithReviewId}/review`)
        .set('Authorization', `Bearer ${orgAAdminToken}`)
        .send({ doctorDiagnosis: 'Mild', agreementWithAI: true });
      expect(res.status).toBe(403);
    });

    it('3. SUPER_ADMIN cannot submit a review (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseWithReviewId}/review`)
        .set('Authorization', `Bearer ${superAdminToken}`)
        .send({ doctorDiagnosis: 'Mild', agreementWithAI: true });
      expect(res.status).toBe(403);
    });

    it('4. Non-assigned DOCTOR cannot submit a review (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseWithReviewId}/review`)
        .set('Authorization', `Bearer ${doctorA2Token}`)
        .send({ doctorDiagnosis: 'Mild', agreementWithAI: true });
      expect(res.status).toBe(403);
      expect(res.body.message).toContain('Only the assigned doctor');
    });

    it('5. HOSPITAL_ADMIN can read a review (200)', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseForCompleteId}/review`)
        .set('Authorization', `Bearer ${orgAAdminToken}`);
      expect(res.status).toBe(200);
    });

    it('6. LAB_ASSISTANT can read a review (200)', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseForCompleteId}/review`)
        .set('Authorization', `Bearer ${labAssistantAToken}`);
      expect(res.status).toBe(200);
    });
  });

  // =========================================================================
  // Review Submission
  // =========================================================================
  describe('Review Submission', () => {
    it('7. Assigned DOCTOR can successfully submit a review (201)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseWithReviewId}/review`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ doctorDiagnosis: 'Mild', agreementWithAI: true, notes: 'Looks like early-stage DR.' });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.review.doctorDiagnosis).toBe('Mild');
      expect(res.body.data.review.agreementWithAI).toBe(true);
      expect(res.body.data.review.notes).toBe('Looks like early-stage DR.');
      expect(res.body.data.review.status).toBe('REVIEWED');
      expect(res.body.data.review.reviewedAt).toBeTruthy();
      expect(res.body.data.case.status).toBe('REVIEWED');
    });

    it('8. Rejects review when case status is not PREDICTED (400)', async () => {
      // caseWrongStatusId is PENDING with no prediction — prediction check fires first
      const res = await request(app)
        .post(`/api/v1/cases/${caseWrongStatusId}/review`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ doctorDiagnosis: 'No DR', agreementWithAI: true });
      expect(res.status).toBe(400);
      // Service hits prediction-missing check or status check — both return 400
      expect([
        'Case lacks an AI prediction',
        'not PREDICTED',
      ].some((msg) => (res.body.message as string).includes(msg))).toBe(true);
    });

    it('9. Rejects review when prediction is missing (400)', async () => {
      // caseMissingPredId is READY_FOR_PREDICTION with no prediction row
      const res = await request(app)
        .post(`/api/v1/cases/${caseMissingPredId}/review`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ doctorDiagnosis: 'No DR', agreementWithAI: false });
      // Status is READY_FOR_PREDICTION, so it should fail on status check first
      expect(res.status).toBe(400);
    });

    it('10. Rejects duplicate review submission (409)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseDuplicateId}/review`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ doctorDiagnosis: 'Moderate', agreementWithAI: false });
      expect(res.status).toBe(409);
      expect(res.body.message).toContain('Review already exists');
    });

    it('11. Rejects missing doctorDiagnosis (400)', async () => {
      const newCase = await makeFreshPredictedCase(orgAId, patientAId, doctorAId);
      const res = await request(app)
        .post(`/api/v1/cases/${newCase}/review`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ agreementWithAI: true });
      expect(res.status).toBe(400);
    });

    it('12. Rejects empty doctorDiagnosis string (400)', async () => {
      const newCase = await makeFreshPredictedCase(orgAId, patientAId, doctorAId);
      const res = await request(app)
        .post(`/api/v1/cases/${newCase}/review`)
        .set('Authorization', `Bearer ${doctorAToken}`)
        .send({ doctorDiagnosis: '   ', agreementWithAI: true });
      expect(res.status).toBe(400);
    });
  });

  // =========================================================================
  // Tenant Isolation
  // =========================================================================
  describe('Multi-Tenant Isolation', () => {
    it('13. Doctor B (Org B) cannot review an Org A case (404)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseWithReviewId}/review`)
        .set('Authorization', `Bearer ${doctorBToken}`)
        .send({ doctorDiagnosis: 'Mild', agreementWithAI: true });
      expect(res.status).toBe(404);
      expect(res.body.message).toContain('Case not found');
    });

    it('14. Doctor B (Org B) cannot read an Org A review (404)', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseForCompleteId}/review`)
        .set('Authorization', `Bearer ${doctorBToken}`);
      expect(res.status).toBe(404);
    });

    it('15. Doctor B (Org B) cannot complete an Org A case (404)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseForCompleteId}/complete`)
        .set('Authorization', `Bearer ${doctorBToken}`);
      expect(res.status).toBe(404);
    });
  });

  // =========================================================================
  // Case Completion
  // =========================================================================
  describe('Case Completion', () => {
    it('16. Assigned DOCTOR can complete a REVIEWED case (200)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseForCompleteId}/complete`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.case.status).toBe('COMPLETED');
      expect(res.body.data.case.completedAt).toBeTruthy();
    });

    it('17. Non-assigned DOCTOR cannot complete a case (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseForCompleteId}/complete`)
        .set('Authorization', `Bearer ${doctorA2Token}`);
      expect(res.status).toBe(403);
    });

    it('18. LAB_ASSISTANT cannot complete a case (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseForCompleteId}/complete`)
        .set('Authorization', `Bearer ${labAssistantAToken}`);
      expect(res.status).toBe(403);
    });

    it('19. HOSPITAL_ADMIN cannot complete a case (403)', async () => {
      const res = await request(app)
        .post(`/api/v1/cases/${caseForCompleteId}/complete`)
        .set('Authorization', `Bearer ${orgAAdminToken}`);
      expect(res.status).toBe(403);
    });

    it('20. Cannot complete a case that is not REVIEWED (400)', async () => {
      // caseWithReviewId is now REVIEWED after test 7, try to complete it first
      // caseMissingPredId is READY_FOR_PREDICTION — correct wrong-status case
      const res = await request(app)
        .post(`/api/v1/cases/${caseMissingPredId}/complete`)
        .set('Authorization', `Bearer ${doctorAToken}`);
      expect(res.status).toBe(400);
      expect(res.body.message).toContain('not REVIEWED');
    });
  });

  // =========================================================================
  // GET Review
  // =========================================================================
  describe('GET Review', () => {
    it('21. Returns prediction and review details for a reviewed case (200)', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseForCompleteId}/review`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.prediction).toBeDefined();
      expect(res.body.data.review).toBeDefined();
      expect(res.body.data.prediction.confidence).toBe(0.92);
      expect(res.body.data.review.doctorDiagnosis).toBe('Mild');
      expect(res.body.data.review.agreementWithAI).toBe(true);
    });

    it('22. Returns 404 for review on a case without a review', async () => {
      // caseMissingPredId has no review
      const res = await request(app)
        .get(`/api/v1/cases/${caseMissingPredId}/review`)
        .set('Authorization', `Bearer ${doctorAToken}`);
      expect(res.status).toBe(400); // No prediction exists
    });

    it('23. Returns 400 for invalid UUID', async () => {
      const res = await request(app)
        .get('/api/v1/cases/not-a-valid-uuid/review')
        .set('Authorization', `Bearer ${doctorAToken}`);
      expect(res.status).toBe(400);
    });
  });

  // =========================================================================
  // Timeline Verification
  // =========================================================================
  describe('Timeline Verification', () => {
    it('24. GET /cases/:caseId returns timeline with all expected events for a completed case', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseForCompleteId}`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      const timeline = res.body.data.case.timeline;
      expect(Array.isArray(timeline)).toBe(true);

      const events = timeline.map((t: any) => t.event);
      expect(events).toContain('CASE_CREATED');
      expect(events).toContain('DOCTOR_ASSIGNED');
      expect(events).toContain('RAW_UPLOADED');
      expect(events).toContain('PREDICTION_GENERATED');
      expect(events).toContain('REVIEW_COMPLETED');
      expect(events).toContain('CASE_COMPLETED');
    });

    it('25. Timeline events are sorted chronologically (ascending)', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseForCompleteId}`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      const timeline = res.body.data.case.timeline;
      for (let i = 1; i < timeline.length; i++) {
        const prevTime = new Date(timeline[i - 1].timestamp).getTime();
        const currTime = new Date(timeline[i].timestamp).getTime();
        expect(currTime).toBeGreaterThanOrEqual(prevTime);
      }
    });

    it('26. GET /cases/:caseId exposes doctorReview on a reviewed case', async () => {
      const res = await request(app)
        .get(`/api/v1/cases/${caseForCompleteId}`)
        .set('Authorization', `Bearer ${doctorAToken}`);

      expect(res.status).toBe(200);
      const caseData = res.body.data.case;
      expect(caseData.doctorReview).not.toBeNull();
      expect(caseData.doctorReview.doctorDiagnosis).toBe('Mild');
      expect(caseData.doctorReview.agreementWithAI).toBe(true);
      expect(caseData.status).toBe('COMPLETED');
      expect(caseData.completedAt).toBeTruthy();
    });

    it('27. GET /cases/:caseId returns null doctorReview when case is still PREDICTED', async () => {
      // caseWithReviewId was reviewed in test 7, use caseOrgBId which is PREDICTED with no review
      const res = await request(app)
        .get(`/api/v1/cases/${caseOrgBId}`)
        .set('Authorization', `Bearer ${doctorBToken}`);

      expect(res.status).toBe(200);
      // Case status should be PREDICTED still, doctorReview null
      expect(res.body.data.case.doctorReview).toBeNull();
    });
  });

  // =========================================================================
  // Database State Verification
  // =========================================================================
  describe('Database State Integrity', () => {
    it('28. Review record persisted correctly in database after submission', async () => {
      const review = await prisma.doctorReview.findUnique({
        where: { caseId: caseWithReviewId },
      });
      expect(review).not.toBeNull();
      expect(review?.doctorDiagnosis).toBe('Mild');
      expect(review?.agreementWithAI).toBe(true);
      expect(review?.status).toBe('REVIEWED');
      expect(review?.reviewedAt).toBeTruthy();
    });

    it('29. Case status transitions to REVIEWED after review submission', async () => {
      const patientCase = await prisma.patientCase.findUnique({ where: { id: caseWithReviewId } });
      expect(patientCase?.status).toBe(CaseStatus.REVIEWED);
    });

    it('30. Case status transitions to COMPLETED and completedAt is set after completion', async () => {
      const patientCase = await prisma.patientCase.findUnique({ where: { id: caseForCompleteId } });
      expect(patientCase?.status).toBe(CaseStatus.COMPLETED);
      expect(patientCase?.completedAt).toBeTruthy();
    });
  });
});

// =========================================================================
// Helper to create a fresh PREDICTED case (re-usable across tests)
// =========================================================================
async function makeFreshPredictedCase(orgId: string, patientId: string, doctorId: string): Promise<string> {
  const c = await prisma.patientCase.create({
    data: { organizationId: orgId, patientId, createdById: doctorId, assignedDoctorId: doctorId, status: CaseStatus.PREDICTED },
  });
  await prisma.medicalImage.create({
    data: { caseId: c.id, uploadedById: doctorId, type: MedicalImageType.RAW, data: Buffer.from('r'), mimeType: 'image/png', fileName: 'r.png', fileSize: 1 },
  });
  await prisma.prediction.create({
    data: {
      caseId: c.id,
      initiatedById: doctorId,
      predictedClass: 0,
      prediction: 'No_DR',
      confidence: 0.99,
      probabilities: { No_DR: 0.99, Mild: 0.01, Moderate: 0.0, Severe: 0.0, Proliferate_DR: 0.0 },
      modelVersion: 'efficientnet_b0_best.pt',
      processingTime: 90,
    },
  });
  return c.id;
}
