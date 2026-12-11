import { env } from "./env.config";
import { parameters, securitySchemes, sharedResponses } from "./swagger/components";
import {
  authSchemas,
  inquirySchemas,
  propertySchemas,
  sharedSchemas,
} from "./swagger/components/schemas";
import { authPaths, inquiryPaths, propertyPaths } from "./swagger/paths";

/**
 * OpenAPI 3.0 specification for the Real Estate API — assembled here from
 * the modular parts under `./swagger/`:
 *
 * - `swagger/components/securitySchemes.ts` — cookie auth schemes
 * - `swagger/components/schemas/*.schemas.ts` — shared / auth / property / inquiry schemas
 * - `swagger/components/parameters.ts`, `swagger/components/responses.ts` — reusable parameters & responses
 * - `swagger/paths/*.paths.ts` — auth / property / inquiry endpoints
 *
 * Served by Swagger UI at `/api-docs` (see `src/settings/app.ts`).
 * Paths are relative to the `/api` server base, e.g.
 * `POST /auth/login` == `POST /api/auth/login`.
 */
export const swaggerSpec = {
  openapi: "3.0.3",
  info: {
    title: "Real Estate API",
    version: "1.0.0",
    description:
      "Real Estate platform API — authentication, property listings (with image uploads) and property inquiries.\n\n" +
      "**Authentication:** cookie-based. `POST /api/auth/login` sets httpOnly `accessToken` and `refreshToken` cookies. " +
      "Protected endpoints require the `accessToken` cookie (use **Authorize** above). `POST /api/auth/refresh` uses the `refreshToken` cookie.\n\n" +
      "**Responses:** successes return `{ data, message }`; errors return `{ error }` with the matching HTTP status.",
  },
  servers: [
    { url: "/api", description: "Current host (relative)" },
    { url: `http://localhost:${env.PORT}/api`, description: "Local development" },
  ],
  tags: [
    { name: "Auth", description: "Registration, login, profile and token management" },
    { name: "Properties", description: "Property CRUD, search, featured and owner listings" },
    { name: "Inquiries", description: "Raise an inquiry against a published property" },
  ],
  components: {
    securitySchemes,
    schemas: {
      ...sharedSchemas,
      ...authSchemas,
      ...propertySchemas,
      ...inquirySchemas,
    },
    parameters,
    responses: sharedResponses,
  },
  paths: {
    ...authPaths,
    ...propertyPaths,
    ...inquiryPaths,
  },
} as const;

export type SwaggerSpec = typeof swaggerSpec;
