/**
 * ApiError — a structured, operational HTTP error.
 *
 * Usage:
 *   throw new ApiError(404, 'Resource not found');
 *   throw new ApiError(400, 'Invalid input', false); // non-operational
 */
class ApiError extends Error {
  public readonly statusCode: number;
  /** True for expected (handled) errors; false for programming bugs */
  public readonly isOperational: boolean;

  constructor(
    statusCode: number,
    message: string,
    isOperational: boolean = true,
  ) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = isOperational;

    // Maintain proper prototype chain in transpiled code
    Object.setPrototypeOf(this, new.target.prototype);
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ApiError;
