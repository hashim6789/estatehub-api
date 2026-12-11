export const authSchemas = {
  UserRole: { type: "string", enum: ["USER", "ADMIN"] },
  User: {
    type: "object",
    required: ["id", "name", "email", "role", "isActive", "createdAt", "updatedAt"],
    properties: {
      id: { type: "string", format: "uuid" },
      name: { type: "string", example: "Aisha Khan" },
      email: { type: "string", format: "email", example: "aisha@example.com" },
      phone: { type: "string", nullable: true, example: "+919876543210" },
      role: { $ref: "#/components/schemas/UserRole" },
      isActive: { type: "boolean", example: true },
      createdAt: { type: "string", format: "date-time" },
      updatedAt: { type: "string", format: "date-time" },
    },
  },
  RegisterRequest: {
    type: "object",
    required: ["name", "email", "password"],
    properties: {
      name: { type: "string", minLength: 2, example: "Aisha Khan" },
      email: { type: "string", format: "email", example: "aisha@example.com" },
      password: { type: "string", format: "password", minLength: 8, example: "password123" },
      phone: { type: "string", example: "+919876543210" },
    },
  },
  LoginRequest: {
    type: "object",
    required: ["email", "password"],
    properties: {
      email: { type: "string", format: "email", example: "aisha@example.com" },
      password: { type: "string", format: "password", example: "password123" },
    },
  },
} as const;
