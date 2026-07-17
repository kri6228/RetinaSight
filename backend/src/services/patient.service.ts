import prisma from '../lib/prisma';
import ApiError from '../utils/ApiError';
import { PatientGender } from '../generated/prisma/client';

export interface CreatePatientInput {
  firstName: string;
  lastName: string;
  dateOfBirth?: Date | null;
  gender?: PatientGender | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface UpdatePatientInput {
  firstName?: string;
  lastName?: string;
  dateOfBirth?: Date | null;
  gender?: PatientGender | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
}

export interface ListPatientsQueryInput {
  page: number;
  limit: number;
  search?: string;
  patientCode?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}

/**
 * Creates a new patient record.
 * Generates an organization-specific sequential patient code inside a transaction.
 * Retries up to 3 times in case of concurrency conflicts on patientCode.
 */
export const createPatient = async (organizationId: string, input: CreatePatientInput) => {
  let retries = 10;
  let lastError: any = null;

  while (retries > 0) {
    try {
      const result = await prisma.$transaction(async (tx) => {
        // Fetch organization to build sequential prefix
        const org = await tx.organization.findUnique({
          where: { id: organizationId },
        });

        if (!org) {
          throw new ApiError(404, 'Organization not found');
        }

        // Clean organization name to get prefix (e.g. "Hospital A" -> "HOS")
        const cleanName = org.name
          .replace(/[^a-zA-Z0-9]/g, '')
          .substring(0, 3)
          .toUpperCase();
        const prefix = cleanName.length >= 3 ? cleanName : 'PAT';

        // Query organization's patient with the highest patientCode
        const lastPatient = await tx.patient.findFirst({
          where: { organizationId },
          orderBy: { patientCode: 'desc' },
        });

        let nextNum = 1;
        if (lastPatient) {
          // Extract trailing digits
          const matches = lastPatient.patientCode.match(/\d+$/);
          if (matches) {
            nextNum = parseInt(matches[0], 10) + 1;
          }
        }

        const patientCode = `${prefix}${String(nextNum).padStart(6, '0')}`;

        return tx.patient.create({
          data: {
            ...input,
            organizationId,
            patientCode,
          },
        });
      });

      return result;
    } catch (error: any) {
      // Prisma unique constraint violation code is P2002
      if (error.code === 'P2002') {
        retries--;
        lastError = error;
        // Introduce randomized backoff delay (jitter) to allow concurrent transactions to complete
        await new Promise((resolve) => setTimeout(resolve, Math.random() * 50 + 10));
      } else {
        throw error;
      }
    }
  }

  throw new ApiError(409, `Failed to generate a unique patient code: ${lastError?.message || 'Conflict'}`);
};

/**
 * Lists patients scoped strictly to an organization.
 * Supports pagination, filters, and optional search.
 */
export const listPatients = async (organizationId: string, query: ListPatientsQueryInput) => {
  const { page, limit, search, patientCode, firstName, lastName, phone } = query;
  const skip = (page - 1) * limit;

  const where: any = {
    organizationId,
  };

  // Field filters
  if (patientCode) {
    where.patientCode = { contains: patientCode, mode: 'insensitive' };
  }
  if (firstName) {
    where.firstName = { contains: firstName, mode: 'insensitive' };
  }
  if (lastName) {
    where.lastName = { contains: lastName, mode: 'insensitive' };
  }
  if (phone) {
    where.phone = { contains: phone, mode: 'insensitive' };
  }

  // Global search across name, code, phone
  if (search) {
    const searchConditions = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { patientCode: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search, mode: 'insensitive' } },
    ];
    // Combine existing conditions with search conditions
    if (where.OR) {
      where.AND = [
        { OR: where.OR },
        { OR: searchConditions }
      ];
      delete where.OR;
    } else {
      where.OR = searchConditions;
    }
  }

  const [patients, total] = await Promise.all([
    prisma.patient.findMany({
      where,
      include: {
        cases: {
          include: {
            prediction: true,
          },
          orderBy: { createdAt: 'desc' },
          take: 1,
        },
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    }),
    prisma.patient.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    patients,
    pagination: {
      page,
      limit,
      total,
      totalPages: totalPages === 0 ? 1 : totalPages,
    },
  };
};

/**
 * Fetches a single patient record by ID, scoped to organization.
 */
export const getPatientById = async (organizationId: string, id: string) => {
  const patient = await prisma.patient.findFirst({
    where: {
      id,
      organizationId,
    },
    include: {
      cases: {
        include: {
          prediction: true,
          doctorReview: {
            include: {
              doctor: {
                select: {
                  firstName: true,
                  lastName: true,
                  email: true,
                },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!patient) {
    throw new ApiError(404, 'Patient not found');
  }

  return patient;
};

/**
 * Updates a patient record, scoped to organization.
 */
export const updatePatient = async (organizationId: string, id: string, input: UpdatePatientInput) => {
  // Ensure the patient exists and belongs to the caller's organization
  await getPatientById(organizationId, id);

  return prisma.patient.update({
    where: { id },
    data: input,
  });
};
