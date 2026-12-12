export const inquiryEndpoints = {
  CREATE: "/",
  MINE: "/mine",
  STATUS: "/:id/status",
} as const;

/** Mirrors the Prisma `InquiryStatus` enum (see `prisma/models/enums.prisma`). */
export const inquiryStatuses = ["PENDING", "CONTACTED", "CLOSED"] as const;

/**
 * Allowed status transitions, in order:
 * PENDING -> CONTACTED | CLOSED, CONTACTED -> CLOSED, CLOSED is terminal.
 * No backwards, same-status, or out-of-CLOSED transitions.
 */
export const inquiryStatusTransitions = {
  PENDING: ["CONTACTED", "CLOSED"],
  CONTACTED: ["CLOSED"],
  CLOSED: [],
} as const;

export const inquiryValidationMessages = {
  INVALID_ID: "Invalid inquiry id",
  INVALID_PROPERTY: "Invalid property id",
  NAME_MIN_LENGTH: "Name must contain at least 2 characters",
  EMAIL_REQUIRED: "Email is required",
  INVALID_EMAIL: "Please provide a valid email address",
  PHONE_MAX_LENGTH: "Phone number must contain at most 20 characters",
  MESSAGE_MIN_LENGTH: "Message must contain at least 10 characters",
  MESSAGE_MAX_LENGTH: "Message must contain at most 2000 characters",
  INVALID_STATUS: "Invalid inquiry status",
} as const;

export const inquiryErrorMessages = {
  NOT_FOUND: "Inquiry not found",
  FORBIDDEN: "Forbidden",
  PROPERTY_NOT_FOUND: "Property not found",
  DUPLICATE: "You have already submitted an inquiry for this property recently.",
  TOO_MANY_REQUESTS: "Too many inquiry submissions. Please try again later.",
  INVALID_STATUS_TRANSITION:
    "Invalid status transition. Status can only move pending to contacted or closed, and contacted to closed.",
} as const;

export const inquiryResponseMessages = {
  CREATE_SUCCESS: "Inquiry submitted successfully",
  LIST_SUCCESS: "Inquiries fetched successfully",
  STATUS_UPDATE_SUCCESS: "Inquiry status updated successfully",
} as const;

export const INQUIRY_DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;
export const INQUIRY_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
export const INQUIRY_RATE_LIMIT_MAX = 5;
