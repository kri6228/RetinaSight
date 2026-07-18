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

    const userRole = req.user.role;
    const isClinic = req.user.organizationType === 'CLINIC';

    // In a clinic, a HOSPITAL_ADMIN has permission to access DOCTOR and LAB_ASSISTANT routes
    const effectiveRoles: UserRole[] = [userRole];
    if (isClinic && userRole === 'HOSPITAL_ADMIN') {
      effectiveRoles.push('DOCTOR', 'LAB_ASSISTANT');
    }

    let isAllowed = allowedRoles.some((r) => effectiveRoles.includes(r));

    // Clinic-specific constraint: A LAB_ASSISTANT in a CLINIC is a receptionist.
    // They are only allowed to manage patient profiles, not clinical cases or image uploads.
    if (isClinic && userRole === 'LAB_ASSISTANT') {
      const isCaseRoute = req.baseUrl.includes('/cases') || req.path.includes('/cases');
      if (isCaseRoute) {
        isAllowed = false;
      }
    }

    console.log(`[RBAC Debug] userRole=${userRole}, orgType=${req.user.organizationType}, isClinic=${isClinic}, effectiveRoles=${JSON.stringify(effectiveRoles)}, allowedRoles=${JSON.stringify(allowedRoles)}, isAllowed=${isAllowed}`);
    if (!isAllowed) {
      next(new ApiError(403, 'Forbidden: Insufficient permissions'));
      return;
    }

    next();
  };
};

export default requireRole;
