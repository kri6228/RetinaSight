import crypto from 'crypto';
import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { UserRole } from '../generated/prisma/client';
import { generateToken } from '../utils/jwt';
import { SafeUser } from '../types/auth.types';
import { AcceptInvitationInput } from '../validators/invitation.validator';

export interface ValidatedInvitation {
  organizationName: string;
  email: string;
  role: UserRole;
}

export interface InvitationResult {
  accessToken: string;
  user: SafeUser;
}

/**
 * Creates a unique invitation record for a new staff member.
 */
export const createInvitation = async (
  organizationId: string,
  email: string,
  role: UserRole,
) => {
  const normalizedEmail = email.trim().toLowerCase();

  // 1. Verify that email is not already registered
  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new ApiError(400, 'A user account with this email already exists.');
  }

  // 2. Generate secure token & expiration (7 days)
  const token = crypto.randomBytes(32).toString('hex');
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7);

  // 3. Create the invitation record
  // If there's an existing pending invitation for this email, we can delete/replace or just create a new one.
  // Standard choice is to create a new one (Prisma handles multiple invitations).
  return prisma.invitation.create({
    data: {
      organizationId,
      email: normalizedEmail,
      role,
      token,
      status: 'PENDING',
      expiresAt,
    },
    include: {
      organization: {
        select: { name: true },
      },
    },
  });
};

/**
 * Validates the invitation token and returns associated metadata.
 */
export const validateInvitation = async (token: string): Promise<ValidatedInvitation> => {
  const invitation = await prisma.invitation.findUnique({
    where: { token },
    include: {
      organization: true,
    },
  });

  if (!invitation) {
    throw new ApiError(404, 'Invitation link is invalid or expired.');
  }

  if (invitation.status === 'ACCEPTED') {
    throw new ApiError(400, 'This invitation has already been accepted.');
  }

  if (invitation.status === 'EXPIRED' || invitation.expiresAt < new Date()) {
    // Lazy-update status if expired on the fly
    if (invitation.status === 'PENDING') {
      await prisma.invitation.update({
        where: { id: invitation.id },
        data: { status: 'EXPIRED' },
      });
    }
    throw new ApiError(400, 'This invitation link has expired.');
  }

  return {
    organizationName: invitation.organization.name,
    email: invitation.email,
    role: invitation.role,
  };
};

/**
 * Completes registration for an invited user.
 */
export const acceptInvitation = async (
  token: string,
  input: AcceptInvitationInput,
): Promise<InvitationResult> => {
  const { firstName, lastName, password } = input;

  // Hashes password
  const salt = await bcrypt.genSalt(10);
  const passwordHash = await bcrypt.hash(password, salt);

  return prisma.$transaction(async (tx) => {
    // 1. Fetch and validate invitation record
    const invitation = await tx.invitation.findUnique({
      where: { token },
      include: { organization: true },
    });

    if (!invitation) {
      throw new ApiError(404, 'Invitation link is invalid or expired.');
    }

    if (invitation.status === 'ACCEPTED') {
      throw new ApiError(400, 'This invitation has already been accepted.');
    }

    if (invitation.expiresAt < new Date()) {
      await tx.invitation.update({
        where: { id: invitation.id },
        data: { status: 'EXPIRED' },
      });
      throw new ApiError(400, 'This invitation link has expired.');
    }

    // 2. Ensure email remains unique
    const existingUser = await tx.user.findUnique({
      where: { email: invitation.email },
    });

    if (existingUser) {
      throw new ApiError(400, 'A user with this email has already registered.');
    }

    // 3. Create the invited user
    const user = await tx.user.create({
      data: {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: invitation.email,
        passwordHash,
        role: invitation.role,
        status: 'ACTIVE',
        organizationId: invitation.organizationId,
      },
    });

    // 4. Mark invitation as accepted
    await tx.invitation.update({
      where: { id: invitation.id },
      data: { status: 'ACCEPTED' },
    });

    // 5. Generate JWT Access Token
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
        organizationType: invitation.organization.type,
        organizationStatus: invitation.organization.status,
      },
    };
  });
};
