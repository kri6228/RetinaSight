import { Request, Response, NextFunction } from 'express';
import { loginSchema } from '../validators/auth.validator';
import { loginUser } from '../services/auth.service';
import ApiError from '../utils/ApiError';

/**
 * Controller to handle authentication requests.
 */
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    const parseResult = loginSchema.safeParse(req.body);

    if (!parseResult.success) {
      // Build a clean formatted validation message, hiding Zod's internal stack/objects
      const messages = parseResult.error.issues.map((issue) => issue.message);
      res.status(400).json({
        success: false,
        message: `Validation error: ${messages.join(', ')}`,
      });
      return;
    }

    const result = await loginUser(parseResult.data);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Controller to fetch details of the currently authenticated user.
 */
export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  try {
    if (!req.user) {
      throw new ApiError(401, 'Please authenticate');
    }

    res.status(200).json({
      success: true,
      message: 'Current user retrieved successfully',
      data: {
        user: req.user,
      },
    });
  } catch (error) {
    next(error);
  }
};
