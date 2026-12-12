import { HttpStatus, sharedErrorMessages, uploadErrorMessages } from '@/constants/index.js';
import type { NextFunction, Request, Response } from 'express';

const { INTERNAL_SERVER_ERROR, BAD_REQUEST, NOTFOUND, CONFLICT, PAYLOAD_TOO_LARGE } = HttpStatus;

type MappableError = Error & {
  statusCode?: number;
  code?: string;
  type?: string;
  issues?: { message: string }[];
};

const isMulterError = (err: MappableError) => err.name === "MulterError";

/** Maps known library/DB errors to safe client responses; details are logged, never leaked. */
const mapError = (err: MappableError): { statusCode: number; message: string } => {
  if (err instanceof AppError) {
    return { statusCode: err.statusCode, message: err.message };
  }

  if (isMulterError(err)) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return { statusCode: PAYLOAD_TOO_LARGE, message: sharedErrorMessages.FILE_TOO_LARGE };
    }
    return { statusCode: BAD_REQUEST, message: uploadErrorMessages.ONLY_IMAGE_FILES_ALLOWED };
  }

  // Prisma unique-constraint violation (e.g. duplicate email race)
  if (err.code === "P2002") {
    return { statusCode: CONFLICT, message: sharedErrorMessages.ALREADY_EXISTS };
  }
  // Prisma record-not-found (e.g. update/delete of a missing row)
  if (err.code === "P2025") {
    return { statusCode: NOTFOUND, message: sharedErrorMessages.NOT_FOUND };
  }
  // Malformed JSON body (body-parser)
  if (err instanceof SyntaxError || err.type === "entity.parse.failed") {
    return { statusCode: BAD_REQUEST, message: sharedErrorMessages.INVALID_REQUEST };
  }
  // Zod validation errors thrown anywhere upstream
  if (err.name === "ZodError" && err.issues?.[0]?.message) {
    return { statusCode: BAD_REQUEST, message: err.issues[0].message };
  }

  return { statusCode: INTERNAL_SERVER_ERROR, message: sharedErrorMessages.SERVER_ERROR };
};

export function errorHandler(err: MappableError, _req: Request, res: Response, _next: NextFunction): void {
  const { statusCode, message } = mapError(err);

  if (statusCode >= INTERNAL_SERVER_ERROR) {
    console.error(`[Error] ${err.message}`);
  }

  res.status(statusCode).json({ error: message });
}

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number = BAD_REQUEST) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}
