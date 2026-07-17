import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { OrganizationStatus, OrganizationType } from '../generated/prisma/client';

export interface CreateOrganizationInput {
  name: string;
  type: OrganizationType;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postalCode?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface UpdateOrganizationInput {
  name?: string;
  type?: OrganizationType;
  address?: string | null;
  city?: string | null;
  state?: string | null;
  country?: string | null;
  postalCode?: string | null;
  phone?: string | null;
  email?: string | null;
}

export interface ListOrganizationsQuery {
  page: number;
  limit: number;
  status?: OrganizationStatus;
  type?: OrganizationType;
  search?: string;
}

import { logAudit } from './audit.service';

export const createOrganization = async (input: CreateOrganizationInput) => {
  const org = await prisma.organization.create({
    data: {
      ...input,
      status: 'ACTIVE',
    },
  });
  await logAudit({
    organizationId: org.id,
    action: 'ORGANIZATION_CREATED',
    entityType: 'Organization',
    entityId: org.id,
    metadata: { name: org.name }
  });
  return org;
};

export const listOrganizations = async (query: ListOrganizationsQuery) => {
  const { page, limit, status, type, search } = query;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (status) {
    where.status = status;
  }
  if (type) {
    where.type = type;
  }
  if (search) {
    where.name = {
      contains: search,
      mode: 'insensitive',
    };
  }

  const [organizations, total] = await Promise.all([
    prisma.organization.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.organization.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    organizations,
    pagination: {
      page,
      limit,
      total,
      totalPages: totalPages === 0 ? 1 : totalPages,
    },
  };
};

export const getOrganizationById = async (id: string) => {
  const organization = await prisma.organization.findUnique({
    where: { id },
  });

  if (!organization) {
    throw new ApiError(404, 'Organization not found');
  }

  return organization;
};

export const updateOrganization = async (id: string, input: UpdateOrganizationInput) => {
  // Check if exists first to return proper 404
  await getOrganizationById(id);

  const org = await prisma.organization.update({
    where: { id },
    data: input,
  });

  await logAudit({
    organizationId: org.id,
    action: 'ORGANIZATION_UPDATED',
    entityType: 'Organization',
    entityId: org.id,
    metadata: { fields: Object.keys(input) }
  });

  return org;
};

export const updateOrganizationStatus = async (id: string, status: OrganizationStatus) => {
  // Check if exists first to return proper 404
  await getOrganizationById(id);

  const org = await prisma.organization.update({
    where: { id },
    data: { status },
  });

  await logAudit({
    organizationId: org.id,
    action: 'ORGANIZATION_STATUS_CHANGED',
    entityType: 'Organization',
    entityId: org.id,
    metadata: { status }
  });

  return org;
};
