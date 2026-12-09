export const authEndpoints = {
  REGISTER: "/register",
  LOGIN: "/login",
} as const;

export const authErrorMessages = {
  EMAIL_ALREADY_REGISTERED: "Email is already registered",
  INVALID_CREDENTIALS: "Invalid email or password",
  ACCOUNT_INACTIVE: "Your account is inactive",
} as const;

export const authValidationMessages = {
  EMAIL_REQUIRED: "Email is required",
  INVALID_EMAIL: "Please provide a valid email address",
  PASSWORD_REQUIRED: "Password is required",
  PASSWORD_MIN_LENGTH: "Password must contain at least 8 characters",
  NAME_MIN_LENGTH: "Name must contain at least 2 characters",
} as const;