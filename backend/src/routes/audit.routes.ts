import { Router } from 'express';
import { getAuditLogs } from '../controllers/audit.controller';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';

const router = Router();

// Global auth & role check guards
router.use(authenticate);
router.use(requireRole('SUPER_ADMIN', 'HOSPITAL_ADMIN', 'DOCTOR', 'LAB_ASSISTANT'));

router.get('/', getAuditLogs);

export default router;
