import { Request, Response, NextFunction } from 'express';
import * as imageService from '../services/image.service';
import {
  imageUploadParamsSchema,
  ALLOWED_MIME_TYPES,
  MAX_FILE_SIZE,
} from '../validators/image.validator';
import ApiError from '../utils/ApiError';

export const uploadImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = req.user;
    if (!user || !user.organizationId) {
      throw new ApiError(401, 'Unauthorized');
    }

    // 1. Validate route params
    const paramsParse = imageUploadParamsSchema.safeParse(req.params);
    if (!paramsParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid case ID format',
      });
      return;
    }

    const { caseId } = paramsParse.data;

    // 2. Validate file presence
    if (!req.file) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Image file is required',
      });
      return;
    }

    const file = req.file;

    // 3. Validate MIME type
    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      res.status(400).json({
        success: false,
        message: `Validation error: Invalid file type. Allowed formats: ${ALLOWED_MIME_TYPES.join(', ')}`,
      });
      return;
    }

    // 4. Validate file size
    if (file.size > MAX_FILE_SIZE) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Image file size must not exceed 10 MB',
      });
      return;
    }

    // 5. Call upload service
    const metadata = await imageService.uploadImage(
      user.organizationId,
      caseId,
      user.id,
      {
        buffer: file.buffer,
        mimetype: file.mimetype,
        originalname: file.originalname,
        size: file.size,
      },
    );

    res.status(201).json({
      success: true,
      message: 'Medical image uploaded successfully',
      data: { image: metadata },
    });
  } catch (error) {
    next(error);
  }
};

import { MedicalImageType } from '../generated/prisma/client';

export const getImage = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const user = req.user;
    if (!user || !user.organizationId) {
      throw new ApiError(401, 'Unauthorized');
    }

    // 1. Validate route params
    const paramsParse = imageUploadParamsSchema.safeParse(req.params);
    if (!paramsParse.success) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invalid case ID format',
      });
      return;
    }

    const { caseId } = paramsParse.data;

    // Determine type query parameter
    let imageType: MedicalImageType = MedicalImageType.RAW;
    const requestedType = req.query['type'] as string;
    if (requestedType === 'PREPROCESSED') {
      imageType = MedicalImageType.PREPROCESSED;
    } else if (requestedType === 'GRADCAM') {
      imageType = MedicalImageType.GRADCAM;
    }

    // 2. Call retrieval service
    const image = await imageService.getImage(user.organizationId, caseId, imageType);

    // 3. Set headers and stream binary
    res.setHeader('Content-Type', image.mimeType);
    res.setHeader('Content-Length', image.fileSize);
    res.end(image.data);
  } catch (error) {
    next(error);
  }
};
