import { Router } from 'express';
import healthRouter from './health.routes';
import authRouter from './auth.routes';
import organizationRouter from './organization.routes';
import staffRouter from './staff.routes';
import patientRouter from './patient.routes';
import caseRouter from './case.routes';
import invitationRouter from './invitation.routes';
import auditRouter from './audit.routes';

const router = Router();

/**
 * Central route aggregator.
 * All routes are mounted under /api/v1 (set in app.ts).
 */
router.use('/health', healthRouter);
router.use('/auth', authRouter);
router.use('/organizations', organizationRouter);
router.use('/patients', patientRouter);
router.use('/cases', caseRouter);
router.use('/invitations', invitationRouter);
router.use('/audit-logs', auditRouter);
router.use('/', staffRouter);

export default router;


