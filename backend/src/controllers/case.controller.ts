import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as caseService from '../services/case.service';
import * as predictionService from '../services/prediction.service';
import {
  createCaseSchema,
  updateCaseSchema,
  listCasesSchema,
} from '../validators/case.validator';
import ApiError from '../utils/ApiError';

const uuidSchema = z.string().uuid({ message: 'Invalid case ID format' });

export const createCase = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      throw new ApiError(401, 'Unauthorized');
    }
    const organizationId = user.organizationId;
    if (!organizationId) {
      throw new ApiError(400, 'User is not associated with any organization');
    }

    const parseResult = createCaseSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const inputData = parseResult.data;

    // Auto-assign DOCTOR as the case reviewer when they create the case themselves
    // (no explicit assignedDoctorId in the request body)
    if (user.role === 'DOCTOR' && !inputData.assignedDoctorId) {
      inputData.assignedDoctorId = user.id;
    }

    const patientCase = await caseService.createCase(
      organizationId,
      user.id,
      inputData,
    );

    res.status(201).json({
      success: true,
      message: 'Case created successfully',
      data: { case: patientCase },
    });
  } catch (error) {
    next(error);
  }
};


export const listCases = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      throw new ApiError(401, 'Unauthorized');
    }
    const organizationId = user.organizationId;
    if (!organizationId) {
      throw new ApiError(400, 'User is not associated with any organization');
    }

    const parseResult = listCasesSchema.safeParse(req.query);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const result = await caseService.listCases(organizationId, parseResult.data);

    res.status(200).json({
      success: true,
      message: 'Cases retrieved successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const getCase = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      throw new ApiError(401, 'Unauthorized');
    }
    const organizationId = user.organizationId;
    if (!organizationId) {
      throw new ApiError(400, 'User is not associated with any organization');
    }

    const caseId = req.params['caseId'] as string;
    const uuidParse = uuidSchema.safeParse(caseId);
    if (!uuidParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid case ID format',
      });
      return;
    }

    const patientCase = await caseService.getCaseById(organizationId, caseId);

    // Map to custom summary structure excluding images
    const rawImagesList = (patientCase as any).medicalImages || [];
    const predictionObj = (patientCase as any).prediction || null;
    const reviewObj = (patientCase as any).doctorReview || null;

    const timeline: any[] = [];
    
    // Case Created
    timeline.push({
      event: 'CASE_CREATED',
      label: 'Case Created',
      timestamp: patientCase.createdAt,
    });

    // Doctor Assigned
    if (patientCase.assignedDoctorId) {
      timeline.push({
        event: 'DOCTOR_ASSIGNED',
        label: 'Doctor Assigned',
        timestamp: patientCase.createdAt,
      });
    }

    // RAW Image Uploaded
    const rawImage = rawImagesList.find((img: any) => img.type === 'RAW');
    if (rawImage) {
      timeline.push({
        event: 'RAW_UPLOADED',
        label: 'RAW Retina Scan Uploaded',
        timestamp: rawImage.createdAt,
      });
    }

    // Prediction Generated
    if (predictionObj) {
      timeline.push({
        event: 'PREDICTION_GENERATED',
        label: 'AI Prediction Generated',
        timestamp: predictionObj.createdAt,
      });
    }

    // Review Completed
    if (reviewObj) {
      timeline.push({
        event: 'REVIEW_COMPLETED',
        label: 'Doctor Clinical Review Completed',
        timestamp: reviewObj.reviewedAt || reviewObj.createdAt,
      });
    }

    // Case Completed
    if (patientCase.completedAt) {
      timeline.push({
        event: 'CASE_COMPLETED',
        label: 'Case Closed / Completed',
        timestamp: patientCase.completedAt,
      });
    }

    // Sort timeline chronologically (ascending)
    timeline.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

    res.status(200).json({
      success: true,
      message: 'Case retrieved successfully',
      data: {
        case: {
          id: patientCase.id,
          status: patientCase.status,
          clinicalReason: patientCase.clinicalReason,
          notes: patientCase.notes,
          createdAt: patientCase.createdAt,
          updatedAt: patientCase.updatedAt,
          completedAt: patientCase.completedAt || null,
          patient: patientCase.patient,
          assignedDoctor: patientCase.assignedDoctor,
          images: rawImagesList.map((img: any) => ({
            imageId: img.id,
            mimeType: img.mimeType,
            fileName: img.fileName,
            fileSize: img.fileSize,
            uploadedAt: img.createdAt,
            type: img.type,
          })),
          prediction: predictionObj ? {
            id: predictionObj.id,
            predictedClass: predictionObj.predictedClass,
            prediction: predictionObj.prediction,
            confidence: predictionObj.confidence,
            probabilities: predictionObj.probabilities,
            modelVersion: predictionObj.modelVersion,
            processingTime: predictionObj.processingTime,
            createdAt: predictionObj.createdAt,
          } : null,
          doctorReview: reviewObj ? {
            id: reviewObj.id,
            doctorId: reviewObj.doctorId,
            doctorDiagnosis: reviewObj.doctorDiagnosis,
            agreementWithAI: reviewObj.agreementWithAI,
            notes: reviewObj.notes,
            status: reviewObj.status,
            reviewedAt: reviewObj.reviewedAt,
          } : null,
          timeline,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateCase = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      throw new ApiError(401, 'Unauthorized');
    }
    const organizationId = user.organizationId;
    if (!organizationId) {
      throw new ApiError(400, 'User is not associated with any organization');
    }

    const caseId = req.params['caseId'] as string;
    const uuidParse = uuidSchema.safeParse(caseId);
    if (!uuidParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid case ID format',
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

    const parseResult = updateCaseSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const patientCase = await caseService.updateCase(
      organizationId,
      user.id,
      user.role,
      caseId,
      parseResult.data,
    );

    res.status(200).json({
      success: true,
      message: 'Case updated successfully',
      data: { case: patientCase },
    });
  } catch (error) {
    next(error);
  }
};

export const triggerPrediction = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      throw new ApiError(401, 'Unauthorized');
    }
    const organizationId = user.organizationId;
    if (!organizationId) {
      throw new ApiError(400, 'User is not associated with any organization');
    }

    const caseId = req.params['caseId'] as string;
    const uuidParse = uuidSchema.safeParse(caseId);
    if (!uuidParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid case ID format',
      });
      return;
    }

    const result = await predictionService.triggerPrediction(
      organizationId,
      caseId,
      user.id,
    );

    res.status(200).json({
      success: true,
      message: 'AI inference prediction completed successfully',
      data: {
        prediction: result.prediction,
        case: {
          id: result.case.id,
          status: result.case.status,
          clinicalReason: result.case.clinicalReason,
          notes: result.case.notes,
          createdAt: result.case.createdAt,
          updatedAt: result.case.updatedAt,
          images: result.case.medicalImages?.map((img: any) => ({
            imageId: img.id,
            mimeType: img.mimeType,
            fileName: img.fileName,
            fileSize: img.fileSize,
            uploadedAt: img.createdAt,
            type: img.type,
          })) || [],
          prediction: result.prediction,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const deleteCase = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = req.user;
    if (!user) {
      throw new ApiError(401, 'Unauthorized');
    }
    const organizationId = user.organizationId;
    if (!organizationId) {
      throw new ApiError(400, 'User is not associated with any organization');
    }

    const caseId = req.params['caseId'] as string;
    const uuidParse = uuidSchema.safeParse(caseId);
    if (!uuidParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid case ID format',
      });
      return;
    }

    await caseService.deleteCaseById(organizationId, caseId, user.role, user.id);

    res.status(200).json({
      success: true,
      message: 'Screening case has been cancelled and deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

