import { z } from "zod";
import { inquiryStatuses, inquiryValidationMessages } from "@/constants/index.js";
import { emptyToUndefined, paginationQuerySchema } from "@/validators/shared/index.js";

const optionalPhone = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().max(20, inquiryValidationMessages.PHONE_MAX_LENGTH).optional()
);

export const createInquirySchema = z.object({
  propertyId: z.string().uuid(inquiryValidationMessages.INVALID_PROPERTY),
  name: z.string().trim().min(2, inquiryValidationMessages.NAME_MIN_LENGTH),
  email: z
    .string()
    .trim()
    .min(1, inquiryValidationMessages.EMAIL_REQUIRED)
    .email(inquiryValidationMessages.INVALID_EMAIL),
  phone: optionalPhone,
  message: z
    .string()
    .trim()
    .min(10, inquiryValidationMessages.MESSAGE_MIN_LENGTH)
    .max(2000, inquiryValidationMessages.MESSAGE_MAX_LENGTH),
});

export const listInquiryQuerySchema = paginationQuerySchema.extend({
  propertyId: z.preprocess(
    emptyToUndefined,
    z.string().uuid(inquiryValidationMessages.INVALID_PROPERTY).optional()
  ),
  status: z.preprocess(emptyToUndefined, z.enum(inquiryStatuses).optional()),
});

export const updateInquiryStatusSchema = z.object({
  status: z.enum(inquiryStatuses, { message: inquiryValidationMessages.INVALID_STATUS }),
});

export type CreateInquiryInput = z.infer<typeof createInquirySchema>;
export type ListInquiryQuery = z.infer<typeof listInquiryQuerySchema>;
export type UpdateInquiryStatusInput = z.infer<typeof updateInquiryStatusSchema>;
