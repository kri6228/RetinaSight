import { Router } from 'express';
import healthRouter from './health.routes';
import authRouter from './auth.routes';

const router = Router();

/**
 * Central route aggregator.
 * All routes are mounted under /api/v1 (set in app.ts).
 */
router.use('/health', healthRouter);
router.use('/auth', authRouter);

export default router;

