import { Request, Response, NextFunction, RequestHandler } from 'express';
import { UserRole } from '../generated/prisma/client';
import ApiError from '../utils/ApiError';

/**
 * Middleware to restrict route access to specific authenticated roles.
 * Must run AFTER the authenticate middleware.
 */
export const requireRole = (...allowedRoles: UserRole[]): RequestHandler => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new ApiError(401, 'Please authenticate'));
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      next(new ApiError(403, 'Forbidden: Insufficient permissions'));
      return;
    }

    next();
  };
};

export default requireRole;
