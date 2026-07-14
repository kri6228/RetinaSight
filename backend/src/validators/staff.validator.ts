import { z } from 'zod';
import { UserStatus } from '../generated/prisma/client';

export const createHospitalAdminSchema = z.object({
  firstName: z
    .string({ message: 'First name is required' })
    .trim()
    .min(1, 'First name cannot be empty'),
  lastName: z
    .string({ message: 'Last name is required' })
    .trim()
    .min(1, 'Last name cannot be empty'),
  email: z
    .string({ message: 'Email is required' })
    .trim()
    .email('Invalid email format'),
  password: z
    .string({ message: 'Password is required' })
    .min(8, 'Password must be at least 8 characters long'),
});

export const updateHospitalAdminSchema = z.object({
  firstName: z.string().trim().min(1, 'First name cannot be empty').optional(),
  lastName: z.string().trim().min(1, 'Last name cannot be empty').optional(),
  email: z.string().trim().email('Invalid email format').optional(),
});

export const updateHospitalAdminStatusSchema = z.object({
  status: z.nativeEnum(UserStatus, { message: 'Invalid user status' }),
});

export const createStaffSchema = z.object({
  firstName: z
    .string({ message: 'First name is required' })
    .trim()
    .min(1, 'First name cannot be empty'),
  lastName: z
    .string({ message: 'Last name is required' })
    .trim()
    .min(1, 'Last name cannot be empty'),
  email: z
    .string({ message: 'Email is required' })
    .trim()
    .email('Invalid email format'),
  password: z
    .string({ message: 'Password is required' })
    .min(8, 'Password must be at least 8 characters long'),
  role: z.enum(['DOCTOR', 'LAB_ASSISTANT'], {
    message: 'Role must be either DOCTOR or LAB_ASSISTANT',
  }),
});

export const updateStaffSchema = z.object({
  firstName: z.string().trim().min(1, 'First name cannot be empty').optional(),
  lastName: z.string().trim().min(1, 'Last name cannot be empty').optional(),
  email: z.string().trim().email('Invalid email format').optional(),
});

export const updateStaffStatusSchema = z.object({
  status: z.nativeEnum(UserStatus, { message: 'Invalid user status' }),
});

export const listStaffSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.nativeEnum(UserStatus).optional(),
  role: z.enum(['DOCTOR', 'LAB_ASSISTANT']).optional(),
  search: z.string().optional(),
});
export const listHospitalAdminsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.nativeEnum(UserStatus).optional(),
  search: z.string().optional(),
});
