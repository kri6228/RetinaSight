import { z } from 'zod';
import { CaseStatus } from '../generated/prisma/client';

export const createCaseSchema = z.object({
  patientId: z
    .string({ message: 'Patient ID is required' })
    .uuid({ message: 'Invalid patient ID format' }),
  clinicalReason: z.string().trim().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
  assignedDoctorId: z
    .preprocess((val) => (val === '' ? null : val), z.string().uuid({ message: 'Invalid doctor ID format' }).optional().nullable())
    .optional()
    .nullable(),
});

export const updateCaseSchema = z.object({
  assignedDoctorId: z
    .preprocess((val) => (val === '' ? null : val), z.string().uuid({ message: 'Invalid doctor ID format' }).optional().nullable())
    .optional()
    .nullable(),
  clinicalReason: z.string().trim().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
  status: z.nativeEnum(CaseStatus, { message: 'Invalid case status value' }).optional(),
});

export const listCasesSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.nativeEnum(CaseStatus, { message: 'Invalid case status filter' }).optional(),
  assignedDoctorId: z
    .preprocess((val) => (val === '' ? null : val), z.string().uuid({ message: 'Invalid doctor ID format' }).optional().nullable())
    .optional()
    .nullable(),
  patientId: z
    .preprocess((val) => (val === '' ? null : val), z.string().uuid({ message: 'Invalid patient ID format' }).optional().nullable())
    .optional()
    .nullable(),
  search: z.string().optional(),
});
