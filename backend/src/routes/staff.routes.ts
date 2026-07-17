import { Router } from 'express';
import {
  createAdmin,
  listAdmins,
  getAdmin,
  updateAdmin,
  updateAdminStatus,
  createStaffMember,
  listStaffMembers,
  getStaffMember,
  updateStaffMember,
  updateStaffMemberStatus,
  resetStaffPassword,
} from '../controllers/staff.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { requireActiveOrg } from '../middleware/org.middleware';

const router = Router();

// Apply authentication and active organization filters to all staff routes
router.use(authenticate);
router.use(requireActiveOrg);

// ── SUPER_ADMIN SCOPED: HOSPITAL ADMIN MANAGEMENT ───────────────────────────

router.post(
  '/organizations/:organizationId/admins',
  requireRole('SUPER_ADMIN'),
  createAdmin,
);

router.get(
  '/organizations/:organizationId/admins',
  requireRole('SUPER_ADMIN'),
  listAdmins,
);

router.get(
  '/organizations/:organizationId/admins/:userId',
  requireRole('SUPER_ADMIN'),
  getAdmin,
);

router.patch(
  '/organizations/:organizationId/admins/:userId',
  requireRole('SUPER_ADMIN'),
  updateAdmin,
);

router.patch(
  '/organizations/:organizationId/admins/:userId/status',
  requireRole('SUPER_ADMIN'),
  updateAdminStatus,
);

// ── HOSPITAL_ADMIN SCOPED: STAFF MANAGEMENT ─────────────────────────────────

router.post(
  '/staff',
  requireRole('HOSPITAL_ADMIN'),
  createStaffMember,
);

router.get(
  '/staff',
  requireRole('HOSPITAL_ADMIN', 'DOCTOR', 'LAB_ASSISTANT'),
  listStaffMembers,
);

router.get(
  '/staff/:userId',
  requireRole('HOSPITAL_ADMIN'),
  getStaffMember,
);

router.patch(
  '/staff/:userId',
  requireRole('HOSPITAL_ADMIN'),
  updateStaffMember,
);

router.patch(
  '/staff/:userId/status',
  requireRole('HOSPITAL_ADMIN'),
  updateStaffMemberStatus,
);

router.post(
  '/staff/:userId/reset-password',
  requireRole('HOSPITAL_ADMIN'),
  resetStaffPassword,
);

export default router;
