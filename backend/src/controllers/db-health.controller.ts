import { Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma';

/**
 * GET /api/v1/health/db
 * Lightweight database connectivity check using a simple SQL ping.
 * Does NOT expose DATABASE_URL, credentials, or hostname.
 */
export const getDbHealth = async (
  _req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    // Lightweight ping — $queryRaw with a literal value that requires no table
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: 'Database connection is healthy',
      data: {
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    // Pass to global error handler; do not expose connection details
    next(error);
  }
};
