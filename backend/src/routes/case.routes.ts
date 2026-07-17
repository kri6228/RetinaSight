import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { requireActiveOrg } from '../middleware/org.middleware';
import * as caseController from '../controllers/case.controller';
import * as reviewController from '../controllers/review.controller';
import imageRouter from './image.routes';
import reviewRouter from './review.routes';

const router = Router();

// Secure all case routes with the authentication middleware
router.use(authenticate);
router.use(requireActiveOrg);

// Mount the image sub-routes
router.use('/:caseId/image', imageRouter);

// Mount the review sub-routes
router.use('/:caseId/review', reviewRouter);

// POST /api/v1/cases — DOCTOR, LAB_ASSISTANT only
router.post(
  '/',
  requireRole('DOCTOR', 'LAB_ASSISTANT'),
  caseController.createCase,
);

// GET /api/v1/cases — HOSPITAL_ADMIN, DOCTOR, LAB_ASSISTANT
router.get(
  '/',
  requireRole('HOSPITAL_ADMIN', 'DOCTOR', 'LAB_ASSISTANT'),
  caseController.listCases,
);

// GET /api/v1/cases/:caseId — HOSPITAL_ADMIN, DOCTOR, LAB_ASSISTANT
router.get(
  '/:caseId',
  requireRole('HOSPITAL_ADMIN', 'DOCTOR', 'LAB_ASSISTANT'),
  caseController.getCase,
);

// PATCH /api/v1/cases/:caseId — DOCTOR, LAB_ASSISTANT only
router.patch(
  '/:caseId',
  requireRole('DOCTOR', 'LAB_ASSISTANT'),
  caseController.updateCase,
);

// POST /api/v1/cases/:caseId/predict — DOCTOR only
router.post(
  '/:caseId/predict',
  requireRole('DOCTOR'),
  caseController.triggerPrediction,
);

// POST /api/v1/cases/:caseId/complete — DOCTOR only
router.post(
  '/:caseId/complete',
  requireRole('DOCTOR'),
  reviewController.completeCase,
);

// DELETE /api/v1/cases/:caseId — DOCTOR, LAB_ASSISTANT, HOSPITAL_ADMIN
router.delete(
  '/:caseId',
  requireRole('HOSPITAL_ADMIN', 'DOCTOR', 'LAB_ASSISTANT'),
  caseController.deleteCase,
);

export default router;
