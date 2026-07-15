import { Router } from 'express';
import multer from 'multer';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import * as imageController from '../controllers/image.controller';

const router = Router({ mergeParams: true });

// Setup Multer to store uploaded files directly in memory
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB limit
  },
});

// Secure all image routes with authentication middleware
router.use(authenticate);

// POST /api/v1/cases/:caseId/image — DOCTOR, LAB_ASSISTANT only
router.post(
  '/',
  requireRole('DOCTOR', 'LAB_ASSISTANT'),
  upload.single('image'),
  imageController.uploadImage,
);

// GET /api/v1/cases/:caseId/image — HOSPITAL_ADMIN, DOCTOR, LAB_ASSISTANT
router.get(
  '/',
  requireRole('HOSPITAL_ADMIN', 'DOCTOR', 'LAB_ASSISTANT'),
  imageController.getImage,
);

export default router;
