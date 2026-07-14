import { Router } from 'express';
import {
  createOrg,
  listOrgs,
  getOrg,
  updateOrg,
  updateOrgStatus,
} from '../controllers/organization.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

// Apply SUPER_ADMIN guards globally to all organization routes
router.use(authenticate);
router.use(requireRole('SUPER_ADMIN'));

router.post('/', createOrg);
router.get('/', listOrgs);
router.get('/:organizationId', getOrg);
router.patch('/:organizationId', updateOrg);
router.patch('/:organizationId/status', updateOrgStatus);

export default router;
