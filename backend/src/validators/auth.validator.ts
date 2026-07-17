import { z } from 'zod';
import { OrganizationType } from '../generated/prisma/client';

export const loginSchema = z.object({
  email: z
    .string({ message: 'Email is required' })
    .trim()
    .min(1, 'Email cannot be empty')
    .email('Invalid email format'),
  password: z
    .string({ message: 'Password is required' })
    .min(1, 'Password cannot be empty'),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const registerOrgSchema = z.object({
  admin: z.object({
    firstName: z.string().trim().min(1, 'First name is required'),
    lastName: z.string().trim().min(1, 'Last name is required'),
    email: z.string().trim().email('Invalid admin email format'),
    password: z.string().min(8, 'Password must be at least 8 characters long'),
  }),
  organization: z.object({
    name: z.string().trim().min(1, 'Organization name is required'),
    type: z.nativeEnum(OrganizationType, { message: 'Invalid organization type' }),
    phone: z.string().trim().min(1, 'Phone number is required'),
    address: z.string().trim().min(1, 'Address is required'),
    city: z.string().trim().min(1, 'City is required'),
    state: z.string().trim().min(1, 'State is required'),
    licenseNumber: z.string().trim().optional(),
  }),
});

export type RegisterOrgInput = z.infer<typeof registerOrgSchema>;

