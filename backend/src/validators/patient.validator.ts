import { z } from 'zod';
import { PatientGender } from '../generated/prisma/client';

const emptyToNull = (val: any) => {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    return trimmed === '' ? null : trimmed;
  }
  return val;
};

export const createPatientSchema = z.object({
  firstName: z
    .string({ message: 'First name is required' })
    .trim()
    .min(1, 'First name cannot be empty'),
  lastName: z
    .string({ message: 'Last name is required' })
    .trim()
    .min(1, 'Last name cannot be empty'),
  dateOfBirth: z
    .string({ message: 'Date of birth is required' })
    .trim()
    .refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid date of birth format' })
    .transform((val) => new Date(val))
    .optional()
    .nullable(),
  gender: z.nativeEnum(PatientGender, { message: 'Invalid gender value' }).optional().nullable(),
  phone: z
    .preprocess(emptyToNull, z.string().optional().nullable())
    .optional()
    .nullable(),
  email: z
    .preprocess(
      emptyToNull,
      z.string().email('Invalid email format').toLowerCase().optional().nullable()
    )
    .optional()
    .nullable(),
  address: z
    .preprocess(emptyToNull, z.string().optional().nullable())
    .optional()
    .nullable(),
});

export const updatePatientSchema = z.object({
  firstName: z.string().trim().min(1, 'First name cannot be empty').optional(),
  lastName: z.string().trim().min(1, 'Last name cannot be empty').optional(),
  dateOfBirth: z
    .string()
    .trim()
    .refine((val) => !isNaN(Date.parse(val)), { message: 'Invalid date of birth format' })
    .transform((val) => new Date(val))
    .optional()
    .nullable(),
  gender: z.nativeEnum(PatientGender, { message: 'Invalid gender value' }).optional().nullable(),
  phone: z
    .preprocess(emptyToNull, z.string().optional().nullable())
    .optional()
    .nullable(),
  email: z
    .preprocess(
      emptyToNull,
      z.string().email('Invalid email format').toLowerCase().optional().nullable()
    )
    .optional()
    .nullable(),
  address: z
    .preprocess(emptyToNull, z.string().optional().nullable())
    .optional()
    .nullable(),
});

export const listPatientsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  search: z.string().optional(),
  patientCode: z.string().optional(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  phone: z.string().optional(),
});
