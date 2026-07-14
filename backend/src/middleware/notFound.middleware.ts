import { Request, Response, NextFunction } from 'express';
import ApiError from '../utils/ApiError';

/**
 * 404 Not Found middleware.
 * Mounted after all valid routes to catch unmatched requests.
 */
const notFoundMiddleware = (
  req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
};

export default notFoundMiddleware;
