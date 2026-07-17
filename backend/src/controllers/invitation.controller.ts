import { Request, Response, NextFunction } from 'express';
import * as invitationService from '../services/invitation.service';
import {
  createInvitationSchema,
  acceptInvitationSchema,
} from '../validators/invitation.validator';
import ApiError from '../utils/ApiError';

/**
 * Controller to send an invitation to a new staff member.
 */
export const sendInvite = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parseResult = createInvitationSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const { email, role } = parseResult.data;
    const organizationId = req.user?.organizationId;

    if (!organizationId) {
      throw new ApiError(403, 'Forbidden: User is not associated with an organization');
    }

    const invitation = await invitationService.createInvitation(organizationId, email, role);

    res.status(201).json({
      success: true,
      message: 'Invitation generated successfully',
      data: {
        invitation: {
          id: invitation.id,
          email: invitation.email,
          role: invitation.role,
          token: invitation.token,
          expiresAt: invitation.expiresAt,
          organizationName: invitation.organization.name,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to validate an invitation link.
 */
export const validateInvite = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = req.params['token'] as string;
    if (!token) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invitation token is required',
      });
      return;
    }

    const metadata = await invitationService.validateInvitation(token);

    res.status(200).json({
      success: true,
      message: 'Invitation is valid',
      data: metadata,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to accept an invitation link and register the user.
 */
export const acceptInvite = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const token = req.params['token'] as string;
    if (!token) {
      res.status(400).json({
        success: false,
        message: 'Validation error: Invitation token is required',
      });
      return;
    }

    const parseResult = acceptInvitationSchema.safeParse(req.body);
    if (!parseResult.success) {
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const result = await invitationService.acceptInvitation(token, parseResult.data);

    res.status(200).json({
      success: true,
      message: 'Invitation accepted and account registered successfully',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};
