import { Router } from 'express';
import { login, getMe, registerOrg } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth.middleware';

const router = Router();

/**
 * POST /api/v1/auth/login
 * Public endpoint to sign in.
 */
router.post('/login', login);

/**
 * POST /api/v1/auth/register-org
 * Public endpoint to self-register a new organization and admin user.
 */
router.post('/register-org', registerOrg);

/**
 * GET /api/v1/auth/me
 * Protected endpoint returning current authenticated user data.
 */
router.get('/me', authenticate, getMe);

export default router;
