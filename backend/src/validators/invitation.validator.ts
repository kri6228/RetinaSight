import { z } from 'zod';
import { UserRole } from '../generated/prisma/client';

export const createInvitationSchema = z.object({
  email: z
    .string({ message: 'Email is required' })
    .trim()
    .min(1, 'Email cannot be empty')
    .email('Invalid email format'),
  role: z.enum(['DOCTOR', 'LAB_ASSISTANT'], {
    errorMap: () => ({ message: 'Invalid role assignment. Must be DOCTOR or LAB_ASSISTANT' }),
  }),
});

export const acceptInvitationSchema = z.object({
  firstName: z
    .string({ message: 'First name is required' })
    .trim()
    .min(1, 'First name cannot be empty'),
  lastName: z
    .string({ message: 'Last name is required' })
    .trim()
    .min(1, 'Last name cannot be empty'),
  password: z
    .string({ message: 'Password is required' })
    .min(8, 'Password must be at least 8 characters long'),
});

export type CreateInvitationInput = z.infer<typeof createInvitationSchema>;
export type AcceptInvitationInput = z.infer<typeof acceptInvitationSchema>;
