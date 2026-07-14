import { Router } from 'express';
import { login, getMe } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * POST /api/v1/auth/login
 * Public endpoint to sign in.
 */
router.post('/login', login);

/**
 * GET /api/v1/auth/me
 * Protected endpoint returning current authenticated user data.
 */
router.get('/me', authenticate, getMe);

export default router;
