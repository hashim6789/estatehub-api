export const sharedSchemas = {
  Error: {
    type: "object",
    required: ["error"],
    properties: { error: { type: "string", example: "Property not found" } },
  },
  PaginationMeta: {
    type: "object",
    required: ["page", "limit", "total", "totalPages"],
    properties: {
      page: { type: "integer", example: 1 },
      limit: { type: "integer", example: 6 },
      total: { type: "integer", example: 42 },
      totalPages: { type: "integer", example: 7 },
    },
  },
} as const;
