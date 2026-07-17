import { UserRole, UserStatus } from '../generated/prisma/client';

export interface SafeUser {
  id: string;
  organizationId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  organizationStatus: string | null;
}

export interface JwtPayload {
  sub: string;
  role: UserRole;
  organizationId: string | null;
}

declare global {
  namespace Express {
    interface Request {
      user?: SafeUser;
    }
  }
}
