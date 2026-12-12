import { responseRef, successResponse } from "../components/responses.js";

const userData = {
  type: "object",
  properties: { user: { $ref: "#/components/schemas/User" } },
} as const;

const nullData = { type: "string", nullable: true, example: null } as const;

export const authPaths = {
  "/auth/register": {
    post: {
      tags: ["Auth"],
      summary: "Register a new account",
      operationId: "register",
      requestBody: {
        required: true,
        content: { "application/json": { schema: { $ref: "#/components/schemas/RegisterRequest" } } },
      },
      responses: {
        "201": successResponse({ description: "Registration successful", data: userData, message: "Registration successful" }),
        "400": responseRef("BadRequest"),
        "409": responseRef("Conflict"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
  "/auth/login": {
    post: {
      tags: ["Auth"],
      summary: "Log in (sets accessToken + refreshToken cookies)",
      operationId: "login",
      requestBody: {
        required: true,
        content: { "application/json": { schema: { $ref: "#/components/schemas/LoginRequest" } } },
      },
      responses: {
        "200": successResponse({
          description: "Login successful — `accessToken` and `refreshToken` cookies are set on the response",
          data: userData,
          message: "Login successful",
          headers: {
            "Set-Cookie": {
              description: "accessToken (15m, httpOnly) and refreshToken (7d, httpOnly, path /api/auth)",
              schema: { type: "string" },
            },
          },
        }),
        "400": responseRef("BadRequest"),
        "401": responseRef("Unauthorized"),
        "403": responseRef("Forbidden"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
  "/auth/me": {
    get: {
      tags: ["Auth"],
      summary: "Get the currently authenticated user",
      operationId: "me",
      security: [{ cookieAuth: [] }],
      responses: {
        "200": successResponse({ description: "Profile fetched successfully", data: userData, message: "Profile fetched successfully" }),
        "401": responseRef("Unauthorized"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
  "/auth/logout": {
    post: {
      tags: ["Auth"],
      summary: "Log out (clears token cookies)",
      operationId: "logout",
      responses: {
        "200": successResponse({ description: "Logout successful", data: nullData, message: "Logout successful" }),
        "500": responseRef("InternalServerError"),
      },
    },
  },
  "/auth/refresh": {
    post: {
      tags: ["Auth"],
      summary: "Issue a new access token from the refresh-token cookie",
      operationId: "refresh",
      security: [{ refreshCookieAuth: [] }],
      responses: {
        "200": successResponse({ description: "Token refreshed successfully — new `accessToken` cookie is set", data: nullData, message: "Token refreshed successfully" }),
        "401": responseRef("Unauthorized"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
} as const;
