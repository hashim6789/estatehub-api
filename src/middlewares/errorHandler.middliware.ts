import { HttpStatus, sharedErrorMessages } from '@/constants';
import { NextFunction, Request, Response } from 'express';

const { INTERNAL_SERVER_ERROR, BAD_REQUEST, UNAUTHORIZED, FORBIDDEN, NOTFOUND } = HttpStatus;

export function errorHandler(err: AppError, req: Request, res: Response, next: NextFunction): void {
  console.error(`[Error] ${err.message}`);

  const statusCode = err.statusCode || INTERNAL_SERVER_ERROR;
  const message = err.message || sharedErrorMessages.SERVER_ERROR;

  res.status(statusCode).json({ error: message });
}

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = BAD_REQUEST | UNAUTHORIZED | FORBIDDEN | NOTFOUND) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}
