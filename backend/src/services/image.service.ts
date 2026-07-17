import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { CaseStatus, MedicalImageType } from '../generated/prisma/client';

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
