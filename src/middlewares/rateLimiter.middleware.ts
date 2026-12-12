import { rateLimitConfig } from '@/configs/ratelLimiter.config.js';
import { ipKeyGenerator, rateLimit } from 'express-rate-limit';
import type { Request } from 'express';
import {
  HttpStatus,
  INQUIRY_RATE_LIMIT_MAX,
  INQUIRY_RATE_LIMIT_WINDOW_MS,
  inquiryErrorMessages,
  sharedErrorMessages,
} from "@/constants/index.js";

const jsonRateLimitHandler = (message: string) =>
  (_req: Request, res: { status: (code: number) => { json: (body: unknown) => void } }) => {
    res.status(HttpStatus.TOO_MANY_REQUESTS).json({ error: message });
  };

export const apiRateLimiter = rateLimit({
  ...rateLimitConfig,
  handler: jsonRateLimitHandler(sharedErrorMessages.RATE_LIMIT_EXCEEDED),
});

/** Stricter bucket for credential endpoints, keyed by IP + normalized email when present. */
export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req: Request) => {
    const ip = ipKeyGenerator(req.ip ?? "");
    const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
    return email ? `${ip}:${email}` : ip;
  },
  handler: jsonRateLimitHandler(sharedErrorMessages.RATE_LIMIT_EXCEEDED),
});

export const inquiryRateLimiter = rateLimit({
  windowMs: INQUIRY_RATE_LIMIT_WINDOW_MS,
  limit: INQUIRY_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: jsonRateLimitHandler(inquiryErrorMessages.TOO_MANY_REQUESTS),
});
