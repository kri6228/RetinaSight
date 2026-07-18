import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as auditService from '../services/audit.service';
import ApiError from '../utils/ApiError';

const listAuditLogsSchema = z.object({
  page: z.preprocess((val) => Number(val || 1), z.number().min(1).default(1)),
  limit: z.preprocess((val) => Number(val || 20), z.number().min(1).max(100).default(20)),
  search: z.string().optional(),
});

export const getAuditLogs = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parseResult = listAuditLogsSchema.safeParse(req.query);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const { page, limit, search } = parseResult.data;
    const organizationId = req.user?.role === 'SUPER_ADMIN' ? undefined : (req.user?.organizationId || null);

    const result = await auditService.listAuditLogs({
      search,
      page,
      limit,
      organizationId,
    });

    res.status(200).json({
      success: true,
      message: 'Audit logs retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
