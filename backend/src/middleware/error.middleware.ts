import { Request, Response, NextFunction } from 'express';
import ApiError from '../utils/ApiError';
import env from '../config/env';

/**
 * Global error-handling middleware.
 * Must have exactly 4 parameters so Express treats it as an error handler.
 */
const errorMiddleware = (
  err: Error | ApiError,
  _req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void => {
  const isDev = env.NODE_ENV === 'development';

  // Map Multer file limit errors to 400 Bad Request with descriptive message
  if (err.name === 'MulterError') {
    const msg = err.message === 'File too large' ? 'Validation error: Image file size must not exceed 10 MB' : err.message;
    err = new ApiError(400, msg);
  }

  // Determine status code and operational flag
  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const isOperational = err instanceof ApiError ? err.isOperational : false;
  const message =
    isOperational || isDev ? err.message : 'An unexpected error occurred';

  const responseBody: Record<string, unknown> = {
    success: false,
    message,
  };

  // Expose stack trace only in development
  if (isDev) {
    responseBody['stack'] = err.stack;
  }

  res.status(statusCode).json(responseBody);
};

export default errorMiddleware;
