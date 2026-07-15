import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as patientService from '../services/patient.service';
import {
  createPatientSchema,
  updatePatientSchema,
  listPatientsSchema,
} from '../validators/patient.validator';
import ApiError from '../utils/ApiError';

const uuidSchema = z.string().uuid({ message: 'Invalid patient ID format' });

export const createPatient = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.user?.organizationId;
    if (!organizationId) {
      throw new ApiError(400, 'User is not associated with any organization');
    }

    const parseResult = createPatientSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const patient = await patientService.createPatient(organizationId, parseResult.data);
    res.status(201).json({
      success: true,
      message: 'Patient created successfully',
      data: { patient },
    });
  } catch (error) {
    next(error);
  }
};

export const listPatients = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.user?.organizationId;
    if (!organizationId) {
      throw new ApiError(400, 'User is not associated with any organization');
    }

    const parseResult = listPatientsSchema.safeParse(req.query);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const result = await patientService.listPatients(organizationId, parseResult.data);
    res.status(200).json({
      success: true,
      message: 'Patients retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getPatient = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.user?.organizationId;
    if (!organizationId) {
      throw new ApiError(400, 'User is not associated with any organization');
    }

    const patientId = req.params['patientId'] as string;
    const uuidParse = uuidSchema.safeParse(patientId);
    if (!uuidParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid patient ID format',
      });
      return;
    }

    const patient = await patientService.getPatientById(organizationId, patientId);
    res.status(200).json({
      success: true,
      message: 'Patient retrieved successfully',
      data: { patient },
    });
  } catch (error) {
    next(error);
  }
};

export const updatePatient = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const organizationId = req.user?.organizationId;
    if (!organizationId) {
      throw new ApiError(400, 'User is not associated with any organization');
    }

    const patientId = req.params['patientId'] as string;
    const uuidParse = uuidSchema.safeParse(patientId);
    if (!uuidParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid patient ID format',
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

    // Reject keys that are not allowed to be modified
    const restrictedKeys = ['organizationId', 'patientCode', 'createdAt', 'updatedAt'];
    const invalidKeys = Object.keys(req.body).filter((key) => restrictedKeys.includes(key));
    if (invalidKeys.length > 0) {
      res.status(400).json({
        success: false,
        message: `Validation error: Modifying keys is not allowed: ${invalidKeys.join(', ')}`,
      });
      return;
    }

    const parseResult = updatePatientSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const patient = await patientService.updatePatient(
      organizationId,
      patientId,
      parseResult.data,
    );
    res.status(200).json({
      success: true,
      message: 'Patient updated successfully',
      data: { patient },
    });
  } catch (error) {
    next(error);
  }
};
