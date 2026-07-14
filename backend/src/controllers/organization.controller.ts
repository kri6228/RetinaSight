import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as organizationService from '../services/organization.service';
import {
  createOrganizationSchema,
  updateOrganizationSchema,
  updateOrganizationStatusSchema,
  listOrganizationsSchema,
} from '../validators/organization.validator';

const uuidSchema = z.string().uuid({ message: 'Invalid UUID format' });

export const createOrg = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parseResult = createOrganizationSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const org = await organizationService.createOrganization(parseResult.data);
    res.status(201).json({
      success: true,
      message: 'Organization created successfully',
      data: { organization: org },
    });
  } catch (error) {
    next(error);
  }
};

export const listOrgs = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parseResult = listOrganizationsSchema.safeParse(req.query);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const result = await organizationService.listOrganizations(parseResult.data);
    res.status(200).json({
      success: true,
      message: 'Organizations retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getOrg = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.params['organizationId'] as string;
    const uuidParse = uuidSchema.safeParse(organizationId);
    if (!uuidParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid organization ID format',
      });
      return;
    }

    const org = await organizationService.getOrganizationById(organizationId);
    res.status(200).json({
      success: true,
      message: 'Organization retrieved successfully',
      data: { organization: org },
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrg = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.params['organizationId'] as string;
    const uuidParse = uuidSchema.safeParse(organizationId);
    if (!uuidParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid organization ID format',
      });
      return;
    }

    // Reject empty update bodies
    if (Object.keys(req.body).length === 0) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Update body cannot be empty',
      });
      return;
    }

    const parseResult = updateOrganizationSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const org = await organizationService.updateOrganization(
      organizationId,
      parseResult.data,
    );
    res.status(200).json({
      success: true,
      message: 'Organization updated successfully',
      data: { organization: org },
    });
  } catch (error) {
    next(error);
  }
};

export const updateOrgStatus = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.params['organizationId'] as string;
    const uuidParse = uuidSchema.safeParse(organizationId);
    if (!uuidParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid organization ID format',
      });
      return;
    }

    const parseResult = updateOrganizationStatusSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const org = await organizationService.updateOrganizationStatus(
      organizationId,
      parseResult.data.status,
    );
    res.status(200).json({
      success: true,
      message: 'Organization status updated successfully',
      data: { organization: org },
    });
  } catch (error) {
    next(error);
  }
};
