import { Router } from 'express';
import { requireRole } from '../middleware/role.middleware';
import * as reviewController from '../controllers/review.controller';

const router = Router({ mergeParams: true });

// POST /api/v1/cases/:caseId/review — DOCTOR only
router.post(
  '/',
  requireRole('DOCTOR'),
  reviewController.submitReview,
);

// GET /api/v1/cases/:caseId/review — HOSPITAL_ADMIN, DOCTOR, LAB_ASSISTANT
router.get(
  '/',
  requireRole('HOSPITAL_ADMIN', 'DOCTOR', 'LAB_ASSISTANT'),
  reviewController.getReview,
);

export default router;
