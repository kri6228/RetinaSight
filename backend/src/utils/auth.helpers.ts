import { UserRole } from '../generated/prisma/client';

/**
 * Validates that:
 *  - SUPER_ADMIN has organizationId = null.
 *  - All other roles (HOSPITAL_ADMIN, DOCTOR, LAB_ASSISTANT) must have organizationId != null.
 */
export const validateRoleOrgConsistency = (
  role: UserRole,
  organizationId: string | null,
): boolean => {
  if (role === 'SUPER_ADMIN') {
    return organizationId === null;
  }
  return organizationId !== null;
};
export default validateRoleOrgConsistency;
