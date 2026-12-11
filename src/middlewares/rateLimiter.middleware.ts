import { rateLimitConfig } from '@/configs/ratelLimiter.config';
import { rateLimit } from 'express-rate-limit';
import {
  HttpStatus,
  INQUIRY_RATE_LIMIT_MAX,
  INQUIRY_RATE_LIMIT_WINDOW_MS,
  inquiryErrorMessages,
} from "@/constants";

export const apiRateLimiter = rateLimit(rateLimitConfig);

export const inquiryRateLimiter = rateLimit({
  windowMs: INQUIRY_RATE_LIMIT_WINDOW_MS,
  limit: INQUIRY_RATE_LIMIT_MAX,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    res.status(HttpStatus.TOO_MANY_REQUESTS).json({
      error: inquiryErrorMessages.TOO_MANY_REQUESTS,
    });
  },
});

