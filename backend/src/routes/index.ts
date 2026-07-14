import { Router } from 'express';
import healthRouter from './health.routes';

const router = Router();

/**
 * Central route aggregator.
 * All routes are mounted under /api/v1 (set in app.ts).
 *
 * Add new feature routers here as the project grows:
 *   import usersRouter from './users.routes';
 *   router.use('/users', usersRouter);
 */
router.use('/health', healthRouter);

export default router;
