import { Router, Request, Response, NextFunction } from 'express';
import {
  createOrg,
  listOrgs,
  getOrg,
  updateOrg,
  updateOrgStatus,
} from '../controllers/organization.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import ApiError from '../utils/ApiError';

const router = Router();

router.use(authenticate);

// Middleware to check if user has access to the target organization
const requireOrgAccess = (req: Request, _res: Response, next: NextFunction) => {
  const user = req.user;
  if (!user) {
    return next(new ApiError(401, 'Unauthorized'));
  }
  
  if (user.role === 'SUPER_ADMIN') {
    return next();
  }
  
  const { organizationId } = req.params;
  if (user.organizationId === organizationId) {
    return next();
  }
  
  return next(new ApiError(403, 'Forbidden: You do not have access to this organization'));
};

router.post('/', requireRole('SUPER_ADMIN'), createOrg);
router.get('/', requireRole('SUPER_ADMIN'), listOrgs);
router.get('/:organizationId', requireOrgAccess, getOrg);
router.patch('/:organizationId', requireOrgAccess, updateOrg);
router.patch('/:organizationId/status', requireRole('SUPER_ADMIN'), updateOrgStatus);

export default router;
