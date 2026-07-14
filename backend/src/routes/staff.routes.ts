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
} from '../controllers/staff.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

// ── SUPER_ADMIN SCOPED: HOSPITAL ADMIN MANAGEMENT ───────────────────────────

router.post(
  '/organizations/:organizationId/admins',
  authenticate,
  requireRole('SUPER_ADMIN'),
  createAdmin,
);

router.get(
  '/organizations/:organizationId/admins',
  authenticate,
  requireRole('SUPER_ADMIN'),
  listAdmins,
);

router.get(
  '/organizations/:organizationId/admins/:userId',
  authenticate,
  requireRole('SUPER_ADMIN'),
  getAdmin,
);

router.patch(
  '/organizations/:organizationId/admins/:userId',
  authenticate,
  requireRole('SUPER_ADMIN'),
  updateAdmin,
);

router.patch(
  '/organizations/:organizationId/admins/:userId/status',
  authenticate,
  requireRole('SUPER_ADMIN'),
  updateAdminStatus,
);

// ── HOSPITAL_ADMIN SCOPED: STAFF MANAGEMENT ─────────────────────────────────

router.post(
  '/staff',
  authenticate,
  requireRole('HOSPITAL_ADMIN'),
  createStaffMember,
);

router.get(
  '/staff',
  authenticate,
  requireRole('HOSPITAL_ADMIN'),
  listStaffMembers,
);

router.get(
  '/staff/:userId',
  authenticate,
  requireRole('HOSPITAL_ADMIN'),
  getStaffMember,
);

router.patch(
  '/staff/:userId',
  authenticate,
  requireRole('HOSPITAL_ADMIN'),
  updateStaffMember,
);

router.patch(
  '/staff/:userId/status',
  authenticate,
  requireRole('HOSPITAL_ADMIN'),
  updateStaffMemberStatus,
);

export default router;
