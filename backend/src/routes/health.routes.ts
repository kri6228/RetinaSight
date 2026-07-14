import { Router } from 'express';
import { getHealth } from '../controllers/health.controller';
import { getDbHealth } from '../controllers/db-health.controller';

const router = Router();

/**
 * GET /api/v1/health
 */
router.get('/', getHealth);

/**
 * GET /api/v1/health/db
 */
router.get('/db', getDbHealth);

export default router;
