import { z } from "zod";
import { authValidationMessages } from "@/constants/index.js";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, authValidationMessages.EMAIL_REQUIRED)
    .email(authValidationMessages.INVALID_EMAIL),

  password: z
    .string()
    .min(1, authValidationMessages.PASSWORD_REQUIRED),
});

export type LoginSchema = z.infer<typeof loginSchema>;