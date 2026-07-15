import { z } from 'zod';

export const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

export const imageUploadParamsSchema = z.object({
  caseId: z.string().uuid({ message: 'Invalid case ID format' }),
});
