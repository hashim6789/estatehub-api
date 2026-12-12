const errorRef = { $ref: "#/components/schemas/Error" } as const;

/** Builds a `{ error }` response (the shape returned by the error handler). */
export const errorResponse = (description: string, example?: string) => ({
  description,
  content: {
    "application/json": {
      schema: errorRef,
      ...(example !== undefined ? { example: { error: example } } : {}),
    },
  },
});

/**
 * Builds a success response in the API's `{ data, message }` envelope.
 * `data` is the schema for the `data` property; `message` is its example.
 */
export const successResponse = ({
  description,
  data,
  message,
  headers,
}: {
  description: string;
  data: Record<string, unknown>;
  message: string;
  headers?: Record<string, unknown>;
}) => ({
  description,
  ...(headers ? { headers } : {}),
  content: {
    "application/json": {
      schema: {
        type: "object",
        required: ["data", "message"],
        properties: {
          data,
          message: { type: "string", example: message },
        },
      },
    },
  },
});

export const sharedResponses = {
  BadRequest: errorResponse("Validation failed or bad request", "Password must contain at least 8 characters"),
  Unauthorized: errorResponse("Missing, invalid or expired access-token cookie", "Unauthorized"),
  Forbidden: errorResponse("Authenticated user does not own this resource / inactive account", "Forbidden"),
  NotFound: errorResponse("Resource not found", "Property not found"),
  Conflict: errorResponse("Conflict (e.g. duplicate email or duplicate inquiry)", "Email is already registered"),
  TooManyRequests: errorResponse(
    "Rate limit exceeded (100 requests / 15 minutes per IP)",
    "Too many requests from this IP, please try again after 15 minutes."
  ),
  InternalServerError: errorResponse("Internal server error"),
} as const;

/** `$ref` to a shared response, e.g. `responses.BadRequest` -> `{ $ref: "..." }`. */
export const responseRef = (name: keyof typeof sharedResponses) => ({
  $ref: `#/components/responses/${name}`,
});
