export const parameters = {
  PropertyId: {
    name: "id",
    in: "path",
    required: true,
    description: "Property UUID",
    schema: { type: "string", format: "uuid" },
  },
  Page: {
    name: "page",
    in: "query",
    schema: { type: "integer", minimum: 1, default: 1 },
    description: "Page number (1-based)",
  },
  Limit: {
    name: "limit",
    in: "query",
    schema: { type: "integer", minimum: 1, maximum: 50, default: 6 },
    description: "Items per page (max 50)",
  },
} as const;
