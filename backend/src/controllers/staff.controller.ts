import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as staffService from '../services/staff.service';
import {
  createHospitalAdminSchema,
  updateHospitalAdminSchema,
  updateHospitalAdminStatusSchema,
  listHospitalAdminsSchema,
  createStaffSchema,
  updateStaffSchema,
  updateStaffStatusSchema,
  listStaffSchema,
} from '../validators/staff.validator';

const uuidSchema = z.string().uuid({ message: 'Invalid UUID format' });

// ── SUPER ADMIN FLOW ────────────────────────────────────────────────────────

export const createAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.params['organizationId'] as string;
    if (!uuidSchema.safeParse(organizationId).success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid organization ID format',
      });
      return;
    }

    const parseResult = createHospitalAdminSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const admin = await staffService.createHospitalAdmin(
      organizationId,
      parseResult.data,
    );
    res.status(201).json({
      success: true,
      message: 'Hospital Admin created successfully',
      data: { admin },
    });
  } catch (error) {
    next(error);
  }
};

export const listAdmins = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.params['organizationId'] as string;
    if (!uuidSchema.safeParse(organizationId).success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid organization ID format',
      });
      return;
    }

    const parseResult = listHospitalAdminsSchema.safeParse(req.query);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const result = await staffService.listHospitalAdmins(
      organizationId,
      parseResult.data,
    );
    res.status(200).json({
      success: true,
      message: 'Hospital Admins retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.params['organizationId'] as string;
    const userId = req.params['userId'] as string;
    if (
      !uuidSchema.safeParse(organizationId).success ||
      !uuidSchema.safeParse(userId).success
    ) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid organization ID or user ID format',
      });
      return;
    }

    const admin = await staffService.getHospitalAdminById(organizationId, userId);
    res.status(200).json({
      success: true,
      message: 'Hospital Admin retrieved successfully',
      data: { admin },
    });
  } catch (error) {
    next(error);
  }
};

export const updateAdmin = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.params['organizationId'] as string;
    const userId = req.params['userId'] as string;
    if (
      !uuidSchema.safeParse(organizationId).success ||
      !uuidSchema.safeParse(userId).success
    ) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid organization ID or user ID format',
      });
      return;
    }

    if (Object.keys(req.body).length === 0) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Update body cannot be empty',
      });
      return;
    }

    const parseResult = updateHospitalAdminSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const admin = await staffService.updateHospitalAdmin(
      organizationId,
      userId,
      parseResult.data,
    );
    res.status(200).json({
      success: true,
      message: 'Hospital Admin updated successfully',
      data: { admin },
    });
  } catch (error) {
    next(error);
  }
};

export const updateAdminStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.params['organizationId'] as string;
    const userId = req.params['userId'] as string;
    if (
      !uuidSchema.safeParse(organizationId).success ||
      !uuidSchema.safeParse(userId).success
    ) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid organization ID or user ID format',
      });
      return;
    }

    const parseResult = updateHospitalAdminStatusSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const admin = await staffService.updateHospitalAdminStatus(
      organizationId,
      userId,
      parseResult.data.status,
    );
    res.status(200).json({
      success: true,
      message: 'Hospital Admin status updated successfully',
      data: { admin },
    });
  } catch (error) {
    next(error);
  }
};

// ── HOSPITAL ADMIN FLOW ─────────────────────────────────────────────────────

export const createStaffMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parseResult = createStaffSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    // Tenant boundary assignment is locked internally in the service (req.user.organizationId)
    const staff = await staffService.createStaff(
      req.user?.organizationId ?? null,
      parseResult.data,
    );
    res.status(201).json({
      success: true,
      message: 'Staff member created successfully',
      data: { staff },
    });
  } catch (error) {
    next(error);
  }
};

export const listStaffMembers = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parseResult = listStaffSchema.safeParse(req.query);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const result = await staffService.listStaff(
      req.user?.organizationId ?? null,
      parseResult.data,
    );
    res.status(200).json({
      success: true,
      message: 'Staff members retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getStaffMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.params['userId'] as string;
    if (!uuidSchema.safeParse(userId).success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid user ID format',
      });
      return;
    }

    const staff = await staffService.getStaffById(
      req.user?.organizationId ?? null,
      userId,
    );
    res.status(200).json({
      success: true,
      message: 'Staff member retrieved successfully',
      data: { staff },
    });
  } catch (error) {
    next(error);
  }
};

export const updateStaffMember = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.params['userId'] as string;
    if (!uuidSchema.safeParse(userId).success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid user ID format',
      });
      return;
    }

    if (Object.keys(req.body).length === 0) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Update body cannot be empty',
      });
      return;
    }

    const parseResult = updateStaffSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const staff = await staffService.updateStaff(
      req.user?.organizationId ?? null,
      userId,
      parseResult.data,
    );
    res.status(200).json({
      success: true,
      message: 'Staff member updated successfully',
      data: { staff },
    });
  } catch (error) {
    next(error);
  }
};

export const updateStaffMemberStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.params['userId'] as string;
    if (!uuidSchema.safeParse(userId).success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid user ID format',
      });
      return;
    }

    const parseResult = updateStaffStatusSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const staff = await staffService.updateStaffStatus(
      req.user?.organizationId ?? null,
      userId,
      parseResult.data.status,
    );
    res.status(200).json({
      success: true,
      message: 'Staff member status updated successfully',
      data: { staff },
    });
  } catch (error) {
    next(error);
  }
};

const resetPasswordSchema = z.object({
  newPassword: z.string().min(6, { message: 'Password must be at least 6 characters long' }),
});

export const resetStaffPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const userId = req.params['userId'] as string;
    if (!uuidSchema.safeParse(userId).success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid user ID format',
      });
      return;
    }

    const parseResult = resetPasswordSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    await staffService.resetStaffPassword(
      req.user?.organizationId ?? null,
      userId,
      parseResult.data.newPassword,
    );

    res.status(200).json({
      success: true,
      message: 'Staff member password reset successfully',
    });
  } catch (error) {
    next(error);
  }
};
