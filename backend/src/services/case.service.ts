import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { CaseStatus } from '../generated/prisma/client';

export interface CreateCaseInput {
  patientId: string;
  clinicalReason?: string | null;
  notes?: string | null;
  assignedDoctorId?: string | null;
}

export interface UpdateCaseInput {
  assignedDoctorId?: string | null;
  clinicalReason?: string | null;
  notes?: string | null;
  status?: CaseStatus;
}

export interface ListCasesQueryInput {
  page: number;
  limit: number;
  status?: CaseStatus;
  assignedDoctorId?: string | null;
  patientId?: string | null;
  search?: string;
}

// Case status hierarchy for validation
// Note on future phase transitions:
//   • Phase 6B will attach RAW retinal images to cases, transitioning status to READY_FOR_PREDICTION.
//   • Phase 7 will trigger ML prediction on PREPROCESSED retinal images, transitioning status to PREDICTED.
//   • Phase 9 will render visual GRADCAM explanations for review.
const statusOrder = [
  CaseStatus.PENDING,
  CaseStatus.ASSIGNED,
  CaseStatus.READY_FOR_PREDICTION,
  CaseStatus.PREDICTED,
  CaseStatus.REVIEWED,
  CaseStatus.COMPLETED,
  CaseStatus.CANCELLED,
];

/**
 * Creates a new case for a patient.
 * Validates patient and doctor constraints.
 */
export const createCase = async (
  organizationId: string,
  createdById: string,
  input: CreateCaseInput,
) => {
  const { patientId, clinicalReason, notes, assignedDoctorId } = input;

  // 1. Validate Patient
  const patient = await prisma.patient.findUnique({
    where: { id: patientId },
  });

  if (!patient) {
    throw new ApiError(400, 'Validation error: Patient does not exist');
  }

  if (patient.organizationId !== organizationId) {
    throw new ApiError(400, 'Validation error: Patient does not belong to your organization');
  }

  // 2. Validate Doctor (if provided)
  let status: CaseStatus = CaseStatus.PENDING;
  if (assignedDoctorId) {
    const doctor = await prisma.user.findUnique({
      where: { id: assignedDoctorId },
    });

    if (!doctor || doctor.organizationId !== organizationId) {
      throw new ApiError(400, 'Validation error: Assigned doctor does not exist in your organization');
    }

    if (doctor.role !== 'DOCTOR') {
      throw new ApiError(400, 'Validation error: Assigned user must have DOCTOR role');
    }

    if (doctor.status !== 'ACTIVE') {
      throw new ApiError(400, 'Validation error: Assigned doctor must be ACTIVE');
    }

    status = CaseStatus.ASSIGNED;
  }

  return prisma.patientCase.create({
    data: {
      organizationId,
      patientId,
      createdById,
      assignedDoctorId: assignedDoctorId || null,
      status,
      clinicalReason,
      notes,
    },
    include: {
      patient: {
        select: {
          id: true,
          patientCode: true,
          firstName: true,
          lastName: true,
          dateOfBirth: true,
          gender: true,
        },
      },
      assignedDoctor: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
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
};

/**
 * Lists cases scoped to caller's organization.
 * Supports pagination, filters, and searching.
 */
export const listCases = async (organizationId: string, query: ListCasesQueryInput) => {
  const { page, limit, status, assignedDoctorId, patientId, search } = query;
  const skip = (page - 1) * limit;

  const where: any = {
    organizationId,
  };

  // Specific filters
  if (status) {
    where.status = status;
  }
  if (assignedDoctorId) {
    where.assignedDoctorId = assignedDoctorId;
  }
  if (patientId) {
    where.patientId = patientId;
  }

  // Searching by code, patient name, doctor name
  if (search) {
    where.OR = [
      {
        patient: {
          OR: [
            { patientCode: { contains: search, mode: 'insensitive' } },
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
          ],
        },
      },
      {
        assignedDoctor: {
          OR: [
            { firstName: { contains: search, mode: 'insensitive' } },
            { lastName: { contains: search, mode: 'insensitive' } },
          ],
        },
      },
    ];
  }

  const [cases, total] = await Promise.all([
    prisma.patientCase.findMany({
      where,
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: {
        patient: {
          select: {
            id: true,
            patientCode: true,
            firstName: true,
            lastName: true,
            dateOfBirth: true,
            gender: true,
          },
        },
        assignedDoctor: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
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
        prediction: true,
        doctorReview: {
          include: {
            doctor: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
    }),
    prisma.patientCase.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    cases,
    pagination: {
      page,
      limit,
      total,
      totalPages: totalPages === 0 ? 1 : totalPages,
    },
  };
};

/**
 * Retrieves details of a specific case, scoped to organization.
 */
export const getCaseById = async (organizationId: string, id: string) => {
  const patientCase = await prisma.patientCase.findFirst({
    where: {
      id,
      organizationId,
    },
    include: {
      patient: {
        select: {
          id: true,
          patientCode: true,
          firstName: true,
          lastName: true,
          dateOfBirth: true,
          gender: true,
        },
      },
      assignedDoctor: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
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
      prediction: true,
      doctorReview: true,
    },
  });

  if (!patientCase) {
    throw new ApiError(404, 'Case not found');
  }

  return patientCase;
};

/**
 * Updates an existing case with role-based restriction enforcement.
 */
export const updateCase = async (
  organizationId: string,
  userId: string,
  userRole: string,
  id: string,
  input: UpdateCaseInput,
) => {
  // Ensure the case exists and belongs to this organization
  const currentCase = await getCaseById(organizationId, id);

  // 1. Enforce RBAC Update Guards
  if (userRole === 'DOCTOR') {
    // Doctors can only modify cases assigned directly to them
    if (currentCase.assignedDoctorId !== userId) {
      throw new ApiError(403, 'Forbidden: Doctors can only update their own assigned cases');
    }
  } else if (userRole === 'LAB_ASSISTANT') {
    // Lab Assistants cannot update doctor-owned information once a doctor is assigned
    if (currentCase.assignedDoctorId !== null) {
      const { clinicalReason, notes, status } = input;
      if (clinicalReason !== undefined || notes !== undefined || status !== undefined) {
        throw new ApiError(403, 'Forbidden: Lab Assistants cannot update doctor-owned information after assignment');
      }
    }
  }

  // 2. Validate Status Transition Rollbacks
  if (input.status && input.status !== currentCase.status) {
    const currentIdx = statusOrder.indexOf(currentCase.status);
    const newIdx = statusOrder.indexOf(input.status);

    if (newIdx < currentIdx) {
      throw new ApiError(
        400,
        `Validation error: Cannot transition case status backwards from ${currentCase.status} to ${input.status}`,
      );
    }
  }

  const updateData: any = { ...input };

  // 3. Validate Doctor Assignment Changes
  if (input.assignedDoctorId !== undefined && input.assignedDoctorId !== currentCase.assignedDoctorId) {
    if (input.assignedDoctorId === null) {
      // If doctor is already assigned, unassigning would implicitly move status back to PENDING.
      // This is forbidden by rollback guards.
      if (currentCase.assignedDoctorId !== null) {
        throw new ApiError(400, 'Validation error: Cannot unassign doctor once assigned');
      }
    } else {
      const doctor = await prisma.user.findUnique({
        where: { id: input.assignedDoctorId },
      });

      if (!doctor || doctor.organizationId !== organizationId) {
        throw new ApiError(400, 'Validation error: Assigned doctor does not exist in your organization');
      }

      if (doctor.role !== 'DOCTOR') {
        throw new ApiError(400, 'Validation error: Assigned user must have DOCTOR role');
      }

      if (doctor.status !== 'ACTIVE') {
        throw new ApiError(400, 'Validation error: Assigned doctor must be ACTIVE');
      }

      // Automatically move status to ASSIGNED if currently PENDING (and not explicitly overridden in input)
      if (currentCase.status === CaseStatus.PENDING && !input.status) {
        updateData.status = CaseStatus.ASSIGNED;
      }
    }
  }

  return prisma.patientCase.update({
    where: { id },
    data: updateData,
    include: {
      patient: {
        select: {
          id: true,
          patientCode: true,
          firstName: true,
          lastName: true,
          dateOfBirth: true,
          gender: true,
        },
      },
      assignedDoctor: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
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
};

/**
 * Securely deletes a patient case along with its related child entities in a transaction.
 * Only allowed for unreviewed / non-finalized cases.
 */
export const deleteCaseById = async (
  organizationId: string,
  id: string,
  role: string,
  userId: string,
) => {
  // 1. Fetch case with relations
  const patientCase = await prisma.patientCase.findFirst({
    where: {
      id,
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

  // 2. Reject if the case is already completed/finalized or reviewed
  if (
    patientCase.status === CaseStatus.COMPLETED ||
    patientCase.status === CaseStatus.REVIEWED ||
    (patientCase.doctorReview && (patientCase.doctorReview.status as string) === 'COMPLETED')
  ) {
    throw new ApiError(
      400,
      'Cannot cancel or delete a screening case that has already been finalized/reviewed by a Doctor.',
    );
  }

  // 3. Authorization check: creator or HOSPITAL_ADMIN
  if (role !== 'HOSPITAL_ADMIN' && patientCase.createdById !== userId) {
    throw new ApiError(
      403,
      'Unauthorized: Only the creator of this case or an organization administrator can delete it.',
    );
  }

  // 4. Cascade delete via transaction
  await prisma.$transaction(async (tx) => {
    // A. Delete Prediction
    if (patientCase.prediction) {
      await tx.prediction.delete({
        where: { caseId: id },
      });
    }

    // B. Delete DoctorReview
    if (patientCase.doctorReview) {
      await tx.doctorReview.delete({
        where: { caseId: id },
      });
    }

    // C. Delete MedicalImages
    await tx.medicalImage.deleteMany({
      where: { caseId: id },
    });

    // D. Delete PatientCase
    await tx.patientCase.delete({
      where: { id },
    });
  });
};

