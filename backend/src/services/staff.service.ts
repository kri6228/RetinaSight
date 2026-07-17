import bcrypt from 'bcryptjs';
import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { userSafeSelect } from '../utils/user-select';
import { UserStatus } from '../generated/prisma/client';

export interface CreateAdminOrStaffInput {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  role?: 'HOSPITAL_ADMIN' | 'DOCTOR' | 'LAB_ASSISTANT';
}

export interface UpdateUserFieldInput {
  firstName?: string;
  lastName?: string;
  email?: string;
}

export interface ListUsersQuery {
  page: number;
  limit: number;
  status?: UserStatus;
  role?: 'DOCTOR' | 'LAB_ASSISTANT';
  search?: string;
}

// ── SUPER ADMIN SCOPED HOSPITAL ADMIN SERVICES ──────────────────────────────

export const createHospitalAdmin = async (
  organizationId: string,
  input: CreateAdminOrStaffInput,
) => {
  const { firstName, lastName, email, password } = input;

  // 1. Verify organization exists and is active
  const organization = await prisma.organization.findUnique({
    where: { id: organizationId },
  });
  if (!organization) {
    throw new ApiError(404, 'Organization not found');
  }

  // 2. Validate email uniqueness globally
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });
  if (existingUser) {
    throw new ApiError(409, 'Email already exists');
  }

  // 3. Hash password
  const hashedPassword = await bcrypt.hash(password!, 10);

  // 4. Create user
  return prisma.user.create({
    data: {
      firstName,
      lastName,
      email: normalizedEmail,
      passwordHash: hashedPassword,
      role: 'HOSPITAL_ADMIN',
      status: 'ACTIVE',
      organizationId,
    },
    select: userSafeSelect,
  });
};

export const listHospitalAdmins = async (organizationId: string, query: any) => {
  const { page, limit, status, search } = query;
  const skip = (page - 1) * limit;

  const where: any = {
    organizationId,
    role: 'HOSPITAL_ADMIN',
  };

  if (status) {
    where.status = status;
  }

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [admins, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: userSafeSelect,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    admins,
    pagination: {
      page,
      limit,
      total,
      totalPages: totalPages === 0 ? 1 : totalPages,
    },
  };
};

export const getHospitalAdminById = async (organizationId: string, userId: string) => {
  const admin = await prisma.user.findFirst({
    where: {
      id: userId,
      organizationId,
      role: 'HOSPITAL_ADMIN',
    },
    select: userSafeSelect,
  });

  if (!admin) {
    throw new ApiError(404, 'Admin not found');
  }

  return admin;
};

export const updateHospitalAdmin = async (
  organizationId: string,
  userId: string,
  input: UpdateUserFieldInput,
) => {
  // Ensure the target admin exists under the tenant organization
  await getHospitalAdminById(organizationId, userId);

  // Check email uniqueness if email is changed
  if (input.email) {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing && existing.id !== userId) {
      throw new ApiError(409, 'Email already exists');
    }
    input.email = normalizedEmail;
  }

  return prisma.user.update({
    where: { id: userId },
    data: input,
    select: userSafeSelect,
  });
};

export const updateHospitalAdminStatus = async (
  organizationId: string,
  userId: string,
  status: UserStatus,
) => {
  await getHospitalAdminById(organizationId, userId);

  return prisma.user.update({
    where: { id: userId },
    data: { status },
    select: userSafeSelect,
  });
};

// ── HOSPITAL ADMIN SCOPED STAFF SERVICES ────────────────────────────────────

export const createStaff = async (
  adminOrgId: string | null,
  input: CreateAdminOrStaffInput,
) => {
  if (!adminOrgId) {
    throw new ApiError(403, 'Hospital Admin must be linked to an organization');
  }

  const { firstName, lastName, email, password, role } = input;

  // 1. Verify organization is ACTIVE
  const organization = await prisma.organization.findUnique({
    where: { id: adminOrgId },
  });
  if (!organization || organization.status !== 'ACTIVE') {
    throw new ApiError(400, 'Associated organization must be active to create staff');
  }

  // 2. Validate email uniqueness globally
  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });
  if (existingUser) {
    throw new ApiError(409, 'Email already exists');
  }

  // 3. Hash password
  const hashedPassword = await bcrypt.hash(password!, 10);

  // 4. Create user (restricted to DOCTOR / LAB_ASSISTANT)
  return prisma.user.create({
    data: {
      firstName,
      lastName,
      email: normalizedEmail,
      passwordHash: hashedPassword,
      role: role!,
      status: 'ACTIVE',
      organizationId: adminOrgId,
    },
    select: userSafeSelect,
  });
};

export const listStaff = async (adminOrgId: string | null, query: ListUsersQuery) => {
  if (!adminOrgId) {
    throw new ApiError(403, 'Hospital Admin must be linked to an organization');
  }

  const { page, limit, status, role, search } = query;
  const skip = (page - 1) * limit;

  // Scoped strictly to the tenant organization and non-admin roles
  const where: any = {
    organizationId: adminOrgId,
    role: { in: ['DOCTOR', 'LAB_ASSISTANT'] },
  };

  if (status) {
    where.status = status;
  }
  if (role) {
    where.role = role;
  }

  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [staff, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: userSafeSelect,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    staff,
    pagination: {
      page,
      limit,
      total,
      totalPages: totalPages === 0 ? 1 : totalPages,
    },
  };
};

export const getStaffById = async (adminOrgId: string | null, userId: string) => {
  if (!adminOrgId) {
    throw new ApiError(403, 'Hospital Admin must be linked to an organization');
  }

  const staff = await prisma.user.findFirst({
    where: {
      id: userId,
      organizationId: adminOrgId,
      role: { in: ['DOCTOR', 'LAB_ASSISTANT'] },
    },
    select: userSafeSelect,
  });

  if (!staff) {
    throw new ApiError(404, 'Staff member not found');
  }

  return staff;
};

export const updateStaff = async (
  adminOrgId: string | null,
  userId: string,
  input: UpdateUserFieldInput,
) => {
  // Ensure staff member belongs to the tenant boundary
  await getStaffById(adminOrgId, userId);

  // Check email uniqueness if email is changed
  if (input.email) {
    const normalizedEmail = input.email.trim().toLowerCase();
    const existing = await prisma.user.findUnique({
      where: { email: normalizedEmail },
    });
    if (existing && existing.id !== userId) {
      throw new ApiError(409, 'Email already exists');
    }
    input.email = normalizedEmail;
  }

  return prisma.user.update({
    where: { id: userId },
    data: input,
    select: userSafeSelect,
  });
};

export const updateStaffStatus = async (
  adminOrgId: string | null,
  userId: string,
  status: UserStatus,
) => {
  await getStaffById(adminOrgId, userId);

  return prisma.user.update({
    where: { id: userId },
    data: { status },
    select: userSafeSelect,
  });
};

export const resetStaffPassword = async (
  adminOrgId: string | null,
  userId: string,
  newPassword: string,
) => {
  await getStaffById(adminOrgId, userId);

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  return prisma.user.update({
    where: { id: userId },
    data: { passwordHash: hashedPassword },
  });
};
