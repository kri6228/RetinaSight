/**
 * Prisma select map to retrieve only safe, non-sensitive user fields.
 * Prevents passwordHash leakage by omission.
 */
export const userSafeSelect = {
  id: true,
  organizationId: true,
  firstName: true,
  lastName: true,
  email: true,
  role: true,
  status: true,
  lastLoginAt: true,
  createdAt: true,
  updatedAt: true,
} as const;

export default userSafeSelect;
