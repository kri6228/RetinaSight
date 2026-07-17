import { Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';

/**
 * Middleware to ensure that the user's organization is active.
 * Restricts access to clinical and management endpoints for users
 * of pending, suspended, inactive, or rejected organizations.
 * Must run AFTER the authenticate middleware.
 */
export const requireActiveOrg = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Please authenticate');
    }

    // SUPER_ADMIN does not belong to an organization and should bypass active status check
    if (req.user.role === 'SUPER_ADMIN') {
      return next();
    }

    if (!req.user.organizationId) {
      throw new ApiError(403, 'Forbidden: User is not associated with any organization');
    }

    // Query organization from PostgreSQL to check its current status
    const organization = await prisma.organization.findUnique({
      where: { id: req.user.organizationId },
    });

    if (!organization) {
      throw new ApiError(403, 'Forbidden: Associated organization does not exist');
    }

    if (organization.status !== 'ACTIVE') {
      throw new ApiError(
        403,
        `Forbidden: Access restricted. Organization status is ${organization.status.toLowerCase()}`,
      );
    }

    next();
  } catch (error) {
    next(error);
  }
};

export default requireActiveOrg;
