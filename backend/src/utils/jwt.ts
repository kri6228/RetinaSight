import jwt from 'jsonwebtoken';
import env from '../config/env';
import ApiError from './ApiError';
import { JwtPayload } from '../types/auth.types';

/**
 * Generates a signed JWT access token.
 */
export const generateToken = (payload: JwtPayload): string => {
  return jwt.sign(payload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as any,
  });
};

/**
 * Verifies a JWT token signature and expiration.
 * Throws a clean operational ApiError on failure.
 */
export const verifyToken = (token: string): JwtPayload => {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET) as jwt.JwtPayload;

    if (!decoded.sub || !decoded.role) {
      throw new ApiError(401, 'Invalid token payload');
    }

    return {
      sub: decoded.sub,
      role: decoded.role as any,
      organizationId: decoded.organizationId ?? null,
    };
  } catch (error: any) {
    if (error instanceof ApiError) {
      throw error;
    }
    if (error.name === 'TokenExpiredError') {
      throw new ApiError(401, 'Token has expired');
    }
    throw new ApiError(401, 'Invalid authentication token');
  }
};
