export const sharedErrorMessages = {
  SERVER_ERROR: "Something went wrong. Please try again later.",
  INVALID_REQUEST: "Invalid request data.",
  NOT_FOUND: "Resource not found",
  ALREADY_EXISTS: "Resource already exists",
  FILE_TOO_LARGE: "File too large",
  RATE_LIMIT_EXCEEDED: "Too many requests from this IP, please try again after 15 minutes.",
} as const;

export const uploadErrorMessages = {
  ONLY_IMAGE_FILES_ALLOWED: "Only image files are allowed",
  AT_LEAST_ONE_IMAGE_REQUIRED: "At least one image is required",
} as const;

export const cloudinaryErrorMessages = {
  IMAGE_UPLOAD_FAILED: "Image upload failed",
} as const;

export const logMessages = {
  CLOUDINARY_DELETE_FAILED: "[Cloudinary] delete failed:",
} as const;

/** Multipart field name the frontend uses when uploading property images. */
export const uploadFields = {
  PROPERTY_IMAGES: "images",
} as const;

export const cloudinaryFolders = {
  PROPERTY_IMAGES: "india-dits/properties",
} as const;

export const apiRoutes = {
  AUTH: "/auth",
  INQUIRIES: "/inquiries",
  PROPERTIES: "/properties",
} as const;

export const appRoutes = {
  API: "/api",
  SWAGGER_DOCS: "/api-docs",
  SWAGGER_DOCS_JSON: "/api-docs.json",
} as const;
