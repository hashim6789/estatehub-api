import { z } from "zod";
import { authValidationMessages } from "@/constants/index.js";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, authValidationMessages.NAME_MIN_LENGTH),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .min(1, authValidationMessages.EMAIL_REQUIRED)
    .email(authValidationMessages.INVALID_EMAIL),

  password: z
    .string()
    .min(8, authValidationMessages.PASSWORD_MIN_LENGTH),

  phone: z
    .string()
    .trim()
    .optional(),
});

export type RegisterSchema = z.infer<typeof registerSchema>;