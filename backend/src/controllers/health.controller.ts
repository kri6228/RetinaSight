import { Request, Response } from 'express';
import env from '../config/env';

/**
 * GET /api/v1/health
 * Returns service health status.
 */
export const getHealth = (_req: Request, res: Response): void => {
  res.status(200).json({
    success: true,
    message: 'RetinaSight API is running',
    data: {
      status: 'healthy',
      environment: env.NODE_ENV,
      timestamp: new Date().toISOString(),
    },
  });
};
