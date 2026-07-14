import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { generateToken } from '../utils/jwt';
import { validateRoleOrgConsistency } from '../utils/auth.helpers';
import { SafeUser } from '../types/auth.types';
import { LoginInput } from '../validators/auth.validator';

export interface LoginResult {
  accessToken: string;
  user: SafeUser;
}

/**
 * Service to handle authentication business logic.
 */
export const loginUser = async (input: LoginInput): Promise<LoginResult> => {
  const { email, password } = input;

  // 1. Normalize email
  const normalizedEmail = email.trim().toLowerCase();

  // 2. Find user in the database (including organization details)
  const user = await prisma.user.findUnique({
    where: { email: normalizedEmail },
    include: { organization: true },
  });

  // 3. Email not found
  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  // 4. Verify password hash
  const isPasswordValid = await bcrypt.compare(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new ApiError(401, 'Invalid email or password');
  }

  // 5. Verify account status
  if (user.status === 'INACTIVE' || user.status === 'SUSPENDED') {
    throw new ApiError(403, 'Your account is inactive or suspended');
  }

  // 6. Validate organization status if user is scoped
  if (user.organizationId !== null) {
    if (!user.organization) {
      throw new ApiError(403, 'User organization does not exist');
    }
    if (
      user.organization.status === 'INACTIVE' ||
      user.organization.status === 'SUSPENDED'
    ) {
      throw new ApiError(403, 'Organization is inactive or suspended');
    }
  }

  // 7. Validate role/organization consistency
  const isConsistent = validateRoleOrgConsistency(user.role, user.organizationId);
  if (!isConsistent) {
    throw new ApiError(403, 'Account configuration mismatch');
  }

  // 7. Update lastLoginAt
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });

  // 8. Generate JWT Access Token
  const accessToken = generateToken({
    sub: user.id,
    role: user.role,
    organizationId: user.organizationId,
  });

  return {
    accessToken,
    user: {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role,
      status: user.status,
      organizationId: user.organizationId,
    },
  };
};
