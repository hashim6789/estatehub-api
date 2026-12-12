import { sharedErrorMessages } from "@/constants";

export const rateLimitConfig = {
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: sharedErrorMessages.RATE_LIMIT_EXCEEDED,
};
