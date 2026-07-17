import { Router } from 'express';
import { authenticate } from '../middleware/auth.middleware';
import { requireRole } from '../middleware/role.middleware';
import { requireActiveOrg } from '../middleware/org.middleware';
import * as patientController from '../controllers/patient.controller';

const router = Router();

// Secure all patient routes using the authentication middleware
router.use(authenticate);
router.use(requireActiveOrg);

// POST /api/v1/patients — DOCTOR, LAB_ASSISTANT only
router.post(
  '/',
  requireRole('DOCTOR', 'LAB_ASSISTANT'),
  patientController.createPatient,
);

// GET /api/v1/patients — HOSPITAL_ADMIN, DOCTOR, LAB_ASSISTANT
router.get(
  '/',
  requireRole('HOSPITAL_ADMIN', 'DOCTOR', 'LAB_ASSISTANT'),
  patientController.listPatients,
);

// GET /api/v1/patients/:patientId — HOSPITAL_ADMIN, DOCTOR, LAB_ASSISTANT
router.get(
  '/:patientId',
  requireRole('HOSPITAL_ADMIN', 'DOCTOR', 'LAB_ASSISTANT'),
  patientController.getPatient,
);

// PATCH /api/v1/patients/:patientId — DOCTOR, LAB_ASSISTANT only
router.patch(
  '/:patientId',
  requireRole('DOCTOR', 'LAB_ASSISTANT'),
  patientController.updatePatient,
);

export default router;
