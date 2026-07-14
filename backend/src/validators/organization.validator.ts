import { z } from 'zod';
import { OrganizationType, OrganizationStatus } from '../generated/prisma/client';

export const createOrganizationSchema = z.object({
  name: z
    .string({ message: 'Name is required' })
    .trim()
    .min(1, 'Name cannot be empty'),
  type: z.nativeEnum(OrganizationType, { message: 'Invalid organization type' }),
  address: z.string().trim().optional().nullable(),
  city: z.string().trim().optional().nullable(),
  state: z.string().trim().optional().nullable(),
  country: z.string().trim().optional().nullable(),
  postalCode: z.string().trim().optional().nullable(),
  phone: z.string().trim().optional().nullable(),
  email: z
    .preprocess((val) => (val === '' ? null : val), z.string().trim().email('Invalid email format').optional().nullable()),
});

export const updateOrganizationSchema = z.object({
  name: z.string().trim().min(1, 'Name cannot be empty').optional(),
  type: z.nativeEnum(OrganizationType, { message: 'Invalid organization type' }).optional(),
  address: z.string().trim().optional().nullable(),
  city: z.string().trim().optional().nullable(),
  state: z.string().trim().optional().nullable(),
  country: z.string().trim().optional().nullable(),
  postalCode: z.string().trim().optional().nullable(),
  phone: z.string().trim().optional().nullable(),
  email: z
    .preprocess((val) => (val === '' ? null : val), z.string().trim().email('Invalid email format').optional().nullable()),
});

export const updateOrganizationStatusSchema = z.object({
  status: z.nativeEnum(OrganizationStatus, { message: 'Invalid organization status' }),
});

export const listOrganizationsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  status: z.nativeEnum(OrganizationStatus).optional(),
  type: z.nativeEnum(OrganizationType).optional(),
  search: z.string().optional(),
});
