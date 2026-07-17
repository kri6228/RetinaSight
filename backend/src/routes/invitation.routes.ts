import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { requireActiveOrg } from '../middleware/org.middleware';
import {
  sendInvite,
  validateInvite,
  acceptInvite,
} from '../controllers/invitation.controller';

const router = Router();

/**
 * POST /api/v1/invitations
 * Protected: Allows organization HOSPITAL_ADMIN to invite new clinical users.
 */
router.post(
  '/',
  authenticate,
  requireActiveOrg,
  requireRole('HOSPITAL_ADMIN'),
  sendInvite,
);

/**
 * GET /api/v1/invitations/validate/:token
 * Public: Validates invitation token validity and returns org details.
 */
router.get('/validate/:token', validateInvite);

/**
 * POST /api/v1/invitations/accept/:token
 * Public: Completes registration of the invited user and logs them in.
 */
router.post('/accept/:token', acceptInvite);

export default router;
