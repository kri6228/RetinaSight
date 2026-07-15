import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { CaseStatus, ReviewStatus } from '../generated/prisma/client';
import { SubmitReviewInput } from '../validators/review.validator';

/**
 * Submits a clinical doctor review for a specific patient case.
 * Enforces tenant isolation, status progression, assigned doctor checks, and single-submission rule.
 *
 * @param organizationId - Tenant organization ID of the request.
 * @param caseId - Patient case ID.
 * @param doctorId - User ID of the reviewing doctor.
 * @param input - The review details (diagnosis, agreement, notes).
 */
export const submitReview = async (
  organizationId: string,
  caseId: string,
  doctorId: string,
  input: SubmitReviewInput,
) => {
  // 1. Fetch case scoping to tenant organization and include prediction & doctorReview
  const patientCase = await prisma.patientCase.findFirst({
    where: {
      id: caseId,
      organizationId,
    },
    include: {
      prediction: true,
      doctorReview: true,
    },
  });

  if (!patientCase) {
    throw new ApiError(404, 'Case not found');
  }

  // 2. Enforce assigned doctor validation
  if (patientCase.assignedDoctorId !== doctorId) {
    throw new ApiError(403, 'Only the assigned doctor can review this case');
  }

  // 3. Prevent duplicate submissions (Conflict 409)
  if (patientCase.doctorReview) {
    throw new ApiError(409, 'Review already exists for this case');
  }

  // 4. Validate that prediction exists
  if (!patientCase.prediction) {
    throw new ApiError(400, 'Case lacks an AI prediction. Review cannot be submitted.');
  }

  // 5. Enforce status sequence: Case must be exactly PREDICTED
  if (patientCase.status !== CaseStatus.PREDICTED) {
    throw new ApiError(400, `Case status is not PREDICTED (current status: ${patientCase.status})`);
  }

  // 6. Save review and update case status transactionally
  const result = await prisma.$transaction(async (tx) => {
    const review = await tx.doctorReview.create({
      data: {
        caseId,
        doctorId,
        doctorDiagnosis: input.doctorDiagnosis,
        agreementWithAI: input.agreementWithAI,
        notes: input.notes,
        status: ReviewStatus.REVIEWED,
        reviewedAt: new Date(),
      },
    });

    const updatedCase = await tx.patientCase.update({
      where: { id: caseId },
      data: { status: CaseStatus.REVIEWED },
    });

    return {
      review,
      case: updatedCase,
    };
  });

  return result;
};

/**
 * Completes a specific case after a clinical review has been submitted.
 * Enforces tenant isolation, assigned doctor checks, and status progression.
 *
 * @param organizationId - Tenant organization ID of the request.
 * @param caseId - Patient case ID.
 * @param doctorId - User ID of the completing doctor.
 */
export const completeCase = async (
  organizationId: string,
  caseId: string,
  doctorId: string,
) => {
  // 1. Fetch case scoping to tenant organization
  const patientCase = await prisma.patientCase.findFirst({
    where: {
      id: caseId,
      organizationId,
    },
  });

  if (!patientCase) {
    throw new ApiError(404, 'Case not found');
  }

  // 2. Enforce assigned doctor validation
  if (patientCase.assignedDoctorId !== doctorId) {
    throw new ApiError(403, 'Only the assigned doctor can complete this case');
  }

  // 3. Enforce status sequence: Case must be exactly REVIEWED
  if (patientCase.status !== CaseStatus.REVIEWED) {
    throw new ApiError(400, `Case status is not REVIEWED (current status: ${patientCase.status})`);
  }

  // 4. Update case status to COMPLETED and save completion timestamp
  const updatedCase = await prisma.patientCase.update({
    where: { id: caseId },
    data: {
      status: CaseStatus.COMPLETED,
      completedAt: new Date(),
    },
  });

  return updatedCase;
};

/**
 * Retrieves the AI prediction details along with the doctor review for a case.
 * Enforces tenant isolation.
 *
 * @param organizationId - Tenant organization ID of the request.
 * @param caseId - Patient case ID.
 */
export const getReviewByCase = async (organizationId: string, caseId: string) => {
  // 1. Fetch case scoping to tenant organization and include prediction & doctorReview
  const patientCase = await prisma.patientCase.findFirst({
    where: {
      id: caseId,
      organizationId,
    },
    include: {
      prediction: true,
      doctorReview: {
        include: {
          doctor: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
    },
  });

  if (!patientCase) {
    throw new ApiError(404, 'Case not found');
  }

  // 2. Ensure prediction exists
  if (!patientCase.prediction) {
    throw new ApiError(400, 'Case lacks an AI prediction');
  }

  // 3. Ensure doctor review exists
  if (!patientCase.doctorReview) {
    throw new ApiError(404, 'Doctor review not found for this case');
  }

  return {
    prediction: patientCase.prediction,
    review: patientCase.doctorReview,
  };
};
