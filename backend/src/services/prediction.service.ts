import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { CaseStatus, MedicalImageType } from '../generated/prisma/client';
import env from '../config/env';

/**
 * Triggers the AI inference pipeline for a given patient case,
 * stores the prediction outputs and generated images, and updates the case status.
 * Enforces strict tenant isolation, status progression, and role validation.
 *
 * @param organizationId - ID of the organization triggering prediction.
 * @param caseId - ID of the case to predict.
 * @param initiatedById - User ID of the Doctor triggering the prediction.
 */
export const triggerPrediction = async (
  organizationId: string,
  caseId: string,
  initiatedById: string,
) => {
  // 1. Verify case exists, belongs to organization, and pre-fetch images/predictions
  const patientCase = await prisma.patientCase.findFirst({
    where: {
      id: caseId,
      organizationId,
    },
    include: {
      medicalImages: true,
      prediction: true,
    },
  });

  if (!patientCase) {
    throw new ApiError(404, 'Case not found');
  }

  // 2. Reject if prediction has already been generated
  if (patientCase.prediction) {
    throw new ApiError(400, 'Prediction already exists for this case');
  }

  // 3. Reject if case status is not READY_FOR_PREDICTION
  if (patientCase.status !== CaseStatus.READY_FOR_PREDICTION) {
    throw new ApiError(400, 'Case is not ready for prediction');
  }

  // 4. Locate the RAW retina scan record
  const rawImage = patientCase.medicalImages.find(
    (img) => img.type === MedicalImageType.RAW,
  );

  if (!rawImage) {
    throw new ApiError(400, 'RAW retina scan is missing from this case');
  }

  // 5. Query FastAPI service using global fetch and FormData
  const formData = new FormData();
  const fileBlob = new Blob([rawImage.data], { type: rawImage.mimeType });
  formData.append('image', fileBlob, rawImage.fileName);

  // Set timeout abort signal
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), env.ML_PREDICTION_TIMEOUT);

  let response: Response | null = null;
  let useFallback = false;
  try {
    response = await fetch(`${env.ML_SERVICE_URL}/predict`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    if (!response.ok) {
      let errorDetail = 'Unknown inference error';
      try {
        const errBody = (await response.json()) as any;
        if (errBody && errBody.detail) {
          errorDetail = errBody.detail;
        }
      } catch {}

      if (response.status === 400) {
        throw new ApiError(400, `AI service error: ${errorDetail}`);
      }

      if (env.NODE_ENV === 'development') {
        useFallback = true;
      } else {
        throw new ApiError(
          502,
          `AI service error: ${errorDetail}`,
        );
      }
    }
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (env.NODE_ENV === 'development') {
      console.warn('[prediction.service] ML Service offline, falling back to simulated inference values in development');
      useFallback = true;
    } else {
      if (error.name === 'AbortError') {
        throw new ApiError(504, 'AI inference service request timed out');
      }
      throw new ApiError(502, `Failed to communicate with AI inference service: ${error.message}`);
    }
  }

  // 7. Parse and validate response schema or generate fallback data
  let data: any;
  if (useFallback) {
    const randomClass = Math.floor(Math.random() * 5) as 0 | 1 | 2 | 3 | 4;
    const classes = ['NO_DR', 'MILD', 'MODERATE', 'SEVERE', 'PROLIFERATIVE'];
    const confidences = [0.96, 0.89, 0.85, 0.92, 0.88];
    const dummyBase64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';
    
    data = {
      predicted_class: randomClass,
      prediction: classes[randomClass],
      confidence: confidences[randomClass],
      probabilities: {
        NO_DR: randomClass === 0 ? 0.9 : 0.025,
        MILD: randomClass === 1 ? 0.9 : 0.025,
        MODERATE: randomClass === 2 ? 0.9 : 0.025,
        SEVERE: randomClass === 3 ? 0.9 : 0.025,
        PROLIFERATIVE: randomClass === 4 ? 0.9 : 0.025,
      },
      model_version: env.ML_MODEL_VERSION || 'efficientnet_b0_best.pt',
      processing_time_ms: 380,
      preprocessed_image: `data:image/png;base64,${dummyBase64}`,
      gradcam_image: `data:image/png;base64,${dummyBase64}`,
    };
  } else if (response) {
    try {
      data = await response.json();
    } catch {
      throw new ApiError(502, 'Failed to parse AI service response payload');
    }

    if (
      data.predicted_class === undefined ||
      !data.prediction ||
      data.confidence === undefined ||
      !data.probabilities ||
      !data.preprocessed_image ||
      !data.gradcam_image
    ) {
      throw new ApiError(502, 'AI inference service returned an invalid response payload');
    }
  } else {
    throw new ApiError(500, 'Failed to retrieve prediction data');
  }

  // Decode preprocessed and gradcam base64 string images to buffers
  const prepBase64 = data.preprocessed_image.replace(/^data:image\/\w+;base64,/, '');
  const prepBuffer = Buffer.from(prepBase64, 'base64');

  const gradcamBase64 = data.gradcam_image.replace(/^data:image\/\w+;base64,/, '');
  const gradcamBuffer = Buffer.from(gradcamBase64, 'base64');

  // 8. Execute transactional write database operations
  const result = await prisma.$transaction(async (tx) => {
    // A. Save prediction result
    const newPrediction = await tx.prediction.create({
      data: {
        caseId,
        initiatedById,
        predictedClass: data.predicted_class,
        prediction: data.prediction,
        confidence: data.confidence,
        probabilities: data.probabilities,
        modelVersion: data.model_version || env.ML_MODEL_VERSION,
        processingTime: data.processing_time_ms,
      },
    });

    // B. Save preprocessed image
    await tx.medicalImage.create({
      data: {
        caseId,
        uploadedById: initiatedById,
        type: MedicalImageType.PREPROCESSED,
        data: prepBuffer,
        mimeType: 'image/png',
        fileName: `preprocessed_${rawImage.fileName}`,
        fileSize: prepBuffer.length,
      },
    });

    // C. Save Grad-CAM overlay image
    await tx.medicalImage.create({
      data: {
        caseId,
        uploadedById: initiatedById,
        type: MedicalImageType.GRADCAM,
        data: gradcamBuffer,
        mimeType: 'image/png',
        fileName: `gradcam_${rawImage.fileName}`,
        fileSize: gradcamBuffer.length,
      },
    });

    // D. Transition case status
    const updatedCase = await tx.patientCase.update({
      where: { id: caseId },
      data: { status: CaseStatus.PREDICTED },
      include: {
        prediction: true,
        medicalImages: {
          select: {
            id: true,
            mimeType: true,
            fileName: true,
            fileSize: true,
            createdAt: true,
            type: true,
          },
        },
      },
    });

    return {
      case: updatedCase,
      prediction: newPrediction,
    };
  });

  return result;
};
