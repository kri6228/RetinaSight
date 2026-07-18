import prisma from '../lib/prisma';
import { AuditAction } from '../generated/prisma/client';

export interface LogAuditInput {
  organizationId?: string | null;
  actorId?: string | null;
  action: AuditAction;
  entityType: string;
  entityId: string;
  metadata?: any;
}

/**
 * Persists an audit log entry to the database.
 */
export const logAudit = async (input: LogAuditInput) => {
  try {
    return await prisma.auditLog.create({
      data: {
        organizationId: input.organizationId || null,
        actorId: input.actorId || null,
        action: input.action,
        entityType: input.entityType,
        entityId: input.entityId,
        metadata: input.metadata || null,
      },
    });
  } catch (err) {
    console.error('Failed to log audit event:', err);
    return null;
  }
};

/**
 * Lists audit logs with optional search filtering and pagination, sorted by date descending.
 */
export const listAuditLogs = async (params: {
  search?: string;
  page: number;
  limit: number;
  organizationId?: string | null;
}) => {
  const { search, page, limit, organizationId } = params;
  const skip = (page - 1) * limit;

  const where: any = {};

  if (organizationId) {
    where.organizationId = organizationId;
  }

  if (search) {
    where.OR = [
      { entityType: { contains: search, mode: 'insensitive' } },
      { entityId: { contains: search, mode: 'insensitive' } },
      {
        actor: {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
            { email: { contains: search, mode: 'insensitive' } },
          ],
        },
      },
    ];
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        actor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    }),
    prisma.auditLog.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    logs,
    pagination: {
      totalItems: total,
      totalPages,
      currentPage: page,
      limit,
    },
  };
};
