import { Request, Response, NextFunction } from 'express';
import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { verifyToken } from '../utils/jwt';
import { validateRoleOrgConsistency } from '../utils/auth.helpers';

/**
 * Authentication middleware to verify access tokens and attach
 * the authenticated user to the Express Request.
 */
export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];

    if (!authHeader) {
      throw new ApiError(401, 'Authorization header is missing');
    }

    if (!authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Invalid authorization header format');
    }

    const token = authHeader.substring(7);
    if (!token) {
      throw new ApiError(401, 'Authentication token is missing');
    }

    // Verify signature, expiration, and format
    const payload = verifyToken(token);

    // Fetch fresh user status and organization status from PostgreSQL to ensure immediate deactivation support
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      include: { organization: true },
    });

    if (!user) {
      throw new ApiError(401, 'User account no longer exists');
    }

    if (user.status === 'INACTIVE' || user.status === 'SUSPENDED') {
      throw new ApiError(401, 'User account is inactive or suspended');
    }

    // Validate organization status if organizationId is present
    if (user.organizationId !== null) {
      if (!user.organization) {
        throw new ApiError(401, 'User organization does not exist');
      }
      if (
        user.organization.status === 'INACTIVE' ||
        user.organization.status === 'SUSPENDED'
      ) {
        throw new ApiError(401, 'Organization is inactive or suspended');
      }
    }

    // Validate role/organization consistency in database
    const isConsistent = validateRoleOrgConsistency(user.role, user.organizationId);
    if (!isConsistent) {
      throw new ApiError(401, 'Account configuration mismatch');
    }

    // Attach safe user details (excluding passwordHash)
    req.user = {
      id: user.id,
      organizationId: user.organizationId,
      organizationType: user.organization?.type || null,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
      organizationStatus: user.organization?.status || null,
    };

    next();
  } catch (error) {
    next(error);
  }
};
