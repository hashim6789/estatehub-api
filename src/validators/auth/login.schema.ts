import { z } from "zod";
import { authValidationMessages } from "@/constants";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, authValidationMessages.EMAIL_REQUIRED)
    .email(authValidationMessages.INVALID_EMAIL),

  password: z
    .string()
    .min(1, authValidationMessages.PASSWORD_REQUIRED),
});

export type LoginSchema = z.infer<typeof loginSchema>;