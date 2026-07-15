import { z } from 'zod';

export const submitReviewSchema = z.object({
  doctorDiagnosis: z
    .string({ error: 'Doctor diagnosis is required' })
    .trim()
    .min(1, 'Doctor diagnosis cannot be empty'),
  agreementWithAI: z.boolean({ error: 'agreementWithAI must be a boolean' }),
  notes: z
    .string()
    .max(5000, 'Notes cannot exceed 5000 characters')
    .optional()
    .nullable(),
});

export type SubmitReviewInput = z.infer<typeof submitReviewSchema>;
