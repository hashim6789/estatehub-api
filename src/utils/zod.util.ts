import { ZodSchema } from 'zod';
import { Request } from 'express';
import { sharedErrorMessages } from '@/constants/index.js';

interface ValidationSuccess<T> {
  success: true;
  data: T;
}

interface ValidationFailure {
  success: false;
  message: string;
}

export type ValidationResult<T> = ValidationSuccess<T> | ValidationFailure;

export function validateRequestBody<T>(schema: ZodSchema<T>, req: Request): ValidationResult<T> {
  const parsed = schema.safeParse(req.body);

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || sharedErrorMessages.INVALID_REQUEST;
    return { success: false, message: firstError };
  }

  return { success: true, data: parsed.data };
}

export function validateRequestQuery<T>(schema: ZodSchema<T>, req: Request): ValidationResult<T> {
  const parsed = schema.safeParse(req.query);

  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message || sharedErrorMessages.INVALID_REQUEST;
    return { success: false, message: firstError };
  }

  return { success: true, data: parsed.data };
}