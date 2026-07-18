import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { CaseStatus, MedicalImageType } from '../generated/prisma/client';
import env from '../config/env';

export interface ImageUploadInput {
  buffer: Buffer;
  mimetype: string;
  originalname: string;
  size: number;
}

/**
 * Persists an uploaded retinal image to PostgreSQL BYTEA storage.
 * If a RAW image already exists for the case, replaces it to prevent duplicates.
 * Transitions case status to READY_FOR_PREDICTION if currently PENDING or ASSIGNED.
 */
export const uploadImage = async (
  organizationId: string,
  caseId: string,
  uploadedById: string,
  file: ImageUploadInput,
) => {
  // 1. Verify case exists and belongs to this organization
  const patientCase = await prisma.patientCase.findFirst({
    where: {
      id: caseId,
      organizationId,
    },
  });

  if (!patientCase) {
    throw new ApiError(404, 'Case not found');
  }

  // 1.5 Validate if the image is a valid fundus scan via the ML service (skipped in test environment)
  if (env.NODE_ENV !== 'test') {
    const formData = new FormData();
    const fileBlob = new Blob([file.buffer], { type: file.mimetype });
    formData.append('image', fileBlob, file.originalname);

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const validateRes = await fetch(`${env.ML_SERVICE_URL}/validate`, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });
      clearTimeout(timeoutId);
      if (!validateRes.ok) {
        let errorDetail = 'Unknown validation error';
        try {
          const errBody = (await validateRes.json()) as any;
          if (errBody && errBody.detail) {
            errorDetail = errBody.detail;
          }
        } catch {}
        throw new ApiError(400, `Image validation failed: ${errorDetail}`);
      }
      const valResult = (await validateRes.json()) as any;
      if (!valResult.valid) {
        throw new ApiError(400, `Image validation failed: ${valResult.message}`);
      }
    } catch (error: any) {
      clearTimeout(timeoutId);
      if (error instanceof ApiError) {
        throw error;
      }
      if (error.name === 'AbortError') {
        throw new ApiError(504, 'AI validation service request timed out');
      }
      // If ML service is offline and we are in development, log warning but proceed.
      // Otherwise, throw.
      if (env.NODE_ENV === 'development') {
        console.warn('[image.service] ML validation service offline during dev, skipping image validation');
      } else {
        throw new ApiError(502, `Failed to validate image with AI service: ${error.message}`);
      }
    }
  }

  // 2. Persist to database using upsert mapped to caseId_type unique constraint
  const image = await prisma.medicalImage.upsert({
    where: {
      caseId_type: {
        caseId,
        type: MedicalImageType.RAW,
      },
    },
    update: {
      uploadedById,
      data: file.buffer as any,
      mimeType: file.mimetype,
      fileName: file.originalname,
      fileSize: file.size,
    },
    create: {
      caseId,
      uploadedById,
      type: MedicalImageType.RAW,
      data: file.buffer as any,
      mimeType: file.mimetype,
      fileName: file.originalname,
      fileSize: file.size,
    },
  });

  // 3. Transition case status to READY_FOR_PREDICTION if appropriate
  if (patientCase.status === CaseStatus.PENDING || patientCase.status === CaseStatus.ASSIGNED) {
    await prisma.patientCase.update({
      where: { id: caseId },
      data: { status: CaseStatus.READY_FOR_PREDICTION },
    });
  }

  return {
    imageId: image.id,
    caseId: image.caseId,
    type: image.type,
    mimeType: image.mimeType,
    fileName: image.fileName,
    fileSize: image.fileSize,
    uploadedAt: image.createdAt,
    uploadedById: image.uploadedById,
  };
};

/**
 * Retrieves the retinal image record containing binary Bytes data,
 * scoped strictly to caller's organization.
 */
export const getImage = async (
  organizationId: string,
  caseId: string,
  type: MedicalImageType = MedicalImageType.RAW,
) => {
  // 1. Verify case exists and belongs to this organization
  const patientCase = await prisma.patientCase.findFirst({
    where: {
      id: caseId,
      organizationId,
    },
  });

  if (!patientCase) {
    throw new ApiError(404, 'Case not found');
  }

  // 2. Fetch image from DB
  const image = await prisma.medicalImage.findUnique({
    where: {
      caseId_type: {
        caseId,
        type,
      },
    },
  });

  if (!image) {
    throw new ApiError(404, `Retinal image of type ${type} not found for this case`);
  }

  return image;
};
