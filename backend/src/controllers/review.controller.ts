import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import * as reviewService from '../services/review.service';
import { submitReviewSchema } from '../validators/review.validator';
import ApiError from '../utils/ApiError';

const uuidSchema = z.string().uuid({ message: 'Invalid case ID format' });

export const submitReview = async (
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

    const parseResult = submitReviewSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const result = await reviewService.submitReview(
      organizationId,
      caseId,
      user.id,
      parseResult.data,
    );

    res.status(201).json({
      success: true,
      message: 'Doctor clinical review submitted successfully',
      data: {
        review: {
          id: result.review.id,
          caseId: result.review.caseId,
          doctorId: result.review.doctorId,
          doctorDiagnosis: result.review.doctorDiagnosis,
          agreementWithAI: result.review.agreementWithAI,
          notes: result.review.notes,
          status: result.review.status,
          reviewedAt: result.review.reviewedAt,
        },
        case: {
          id: result.case.id,
          status: result.case.status,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const completeCase = async (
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

    const updatedCase = await reviewService.completeCase(
      organizationId,
      caseId,
      user.id,
    );

    res.status(200).json({
      success: true,
      message: 'Case clinical workflow completed successfully',
      data: {
        case: {
          id: updatedCase.id,
          status: updatedCase.status,
          completedAt: updatedCase.completedAt,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const getReview = async (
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

    const result = await reviewService.getReviewByCase(organizationId, caseId);

    res.status(200).json({
      success: true,
      message: 'Doctor review retrieved successfully',
      data: {
        prediction: {
          id: result.prediction.id,
          caseId: result.prediction.caseId,
          predictedClass: result.prediction.predictedClass,
          prediction: result.prediction.prediction,
          confidence: result.prediction.confidence,
          probabilities: result.prediction.probabilities,
          modelVersion: result.prediction.modelVersion,
          processingTime: result.prediction.processingTime,
          createdAt: result.prediction.createdAt,
        },
        // review may be null if doctor has not yet submitted sign-off
        review: result.review ? {
          id: result.review.id,
          caseId: result.review.caseId,
          doctorId: result.review.doctorId,
          doctorName: result.review.doctor
            ? `${result.review.doctor.firstName} ${result.review.doctor.lastName}`
            : null,
          doctorEmail: result.review.doctor?.email || null,
          doctorDiagnosis: result.review.doctorDiagnosis,
          agreementWithAI: result.review.agreementWithAI,
          notes: result.review.notes,
          status: result.review.status,
          reviewedAt: result.review.reviewedAt,
          createdAt: result.review.createdAt,
        } : null,
      },
    });
  } catch (error) {
    next(error);
  }
};
