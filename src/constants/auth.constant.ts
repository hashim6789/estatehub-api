export const authEndpoints = {
  REGISTER: "/register",
  LOGIN: "/login",
  ME: "/me",
  LOGOUT: "/logout",
  REFRESH: "/refresh",
} as const;

export const authErrorMessages = {
  EMAIL_ALREADY_REGISTERED: "Email is already registered",
  INVALID_CREDENTIALS: "Invalid email or password",
  ACCOUNT_INACTIVE: "Your account is inactive",
  UNAUTHORIZED: "Unauthorized",
  INVALID_TOKEN: "Invalid or expired token",
} as const;

export const authValidationMessages = {
  EMAIL_REQUIRED: "Email is required",
  INVALID_EMAIL: "Please provide a valid email address",
  PASSWORD_REQUIRED: "Password is required",
  PASSWORD_MIN_LENGTH: "Password must contain at least 8 characters",
  NAME_MIN_LENGTH: "Name must contain at least 2 characters",
} as const;

export const authTokenExpiry = {
  ACCESS_TOKEN: "15m",
  REFRESH_TOKEN: "7d",
} as const;

export const authResponseMessages = {
  REGISTER_SUCCESS: "Registration successful",
  LOGIN_SUCCESS: "Login successful",
  LOGOUT_SUCCESS: "Logout successful",
  PROFILE_FETCH_SUCCESS: "Profile fetched successfully",
  TOKEN_REFRESH_SUCCESS: "Token refreshed successfully",
} as const;