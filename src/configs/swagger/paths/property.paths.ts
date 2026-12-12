import { responseRef, successResponse } from "../components/responses.js";

const propertyRef = { $ref: "#/components/schemas/Property" } as const;

const propertyData = {
  type: "object",
  properties: { property: propertyRef },
} as const;

const propertiesData = {
  type: "object",
  properties: { properties: { type: "array", items: propertyRef } },
} as const;

const nullData = { type: "string", nullable: true, example: null } as const;

export const propertyPaths = {
  "/properties": {
    get: {
      tags: ["Properties"],
      summary: "List published properties (paginated, filterable)",
      operationId: "listProperties",
      parameters: [
        { $ref: "#/components/parameters/Page" },
        { $ref: "#/components/parameters/Limit" },
        {
          name: "location",
          in: "query",
          description: "Case-insensitive match against city or address",
          schema: { type: "string" },
          example: "Bengaluru",
        },
        { name: "minPrice", in: "query", schema: { type: "number", format: "double", minimum: 0 } },
        { name: "maxPrice", in: "query", schema: { type: "number", format: "double", minimum: 0 } },
        { name: "propertyType", in: "query", schema: { $ref: "#/components/schemas/PropertyType" } },
        { name: "bedrooms", in: "query", description: "Minimum bedrooms", schema: { type: "integer", minimum: 0 } },
        {
          name: "sort",
          in: "query",
          schema: { type: "string", enum: ["newest", "low-to-high", "high-to-low"], default: "newest" },
        },
      ],
      responses: {
        "200": successResponse({
          description: "Properties fetched",
          data: {
            type: "object",
            properties: {
              properties: { type: "array", items: propertyRef },
              pagination: { $ref: "#/components/schemas/PaginationMeta" },
            },
          },
          message: "Properties fetched",
        }),
        "400": responseRef("BadRequest"),
        "500": responseRef("InternalServerError"),
      },
    },
    post: {
      tags: ["Properties"],
      summary: "Create a property (requires at least one image upload)",
      description:
        "At least one image file is required (JPEG/PNG/GIF/WebP/BMP/AVIF, max 5MB each, up to 6). File contents are verified by signature, not just declared mimetype — non-image files (PDF, DOCX, etc.) are rejected with 400. Text fields are trimmed before validation/storage.",
      operationId: "createProperty",
      security: [{ cookieAuth: [] }],
      requestBody: {
        required: true,
        content: { "multipart/form-data": { schema: { $ref: "#/components/schemas/PropertyFormFields" } } },
      },
      responses: {
        "201": successResponse({ description: "Property created", data: propertyData, message: "Property created" }),
        "400": responseRef("BadRequest"),
        "401": responseRef("Unauthorized"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
  "/properties/mine": {
    get: {
      tags: ["Properties"],
      summary: "List properties owned by the authenticated user",
      operationId: "listMyProperties",
      security: [{ cookieAuth: [] }],
      responses: {
        "200": successResponse({ description: "Properties fetched", data: propertiesData, message: "Properties fetched" }),
        "401": responseRef("Unauthorized"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
  "/properties/featured": {
    get: {
      tags: ["Properties"],
      summary: "List featured published properties",
      operationId: "listFeaturedProperties",
      parameters: [
        {
          name: "limit",
          in: "query",
          description: "Max items to return (default 3, capped at 12)",
          schema: { type: "integer", minimum: 1, maximum: 12, default: 3 },
        },
      ],
      responses: {
        "200": successResponse({ description: "Featured properties fetched", data: propertiesData, message: "Featured properties fetched" }),
        "500": responseRef("InternalServerError"),
      },
    },
  },
  "/properties/{id}/similar": {
    parameters: [
      { $ref: "#/components/parameters/PropertyId" },
      {
        name: "limit",
        in: "query",
        description: "Max items to return (default 3, capped at 12)",
        schema: { type: "integer", minimum: 1, maximum: 12, default: 3 },
      },
    ],
    get: {
      tags: ["Properties"],
      summary: "List properties similar to the given property",
      operationId: "listSimilarProperties",
      description:
        "Content-based ranking over a bounded published candidate pool (same city or property type): same city/type/listing type, bedroom and price/area-band closeness, featured boost. The source property and unpublished properties are excluded; featured/newest published properties fill short results.",
      responses: {
        "200": successResponse({ description: "Similar properties fetched", data: propertiesData, message: "Similar properties fetched" }),
        "404": responseRef("NotFound"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
  "/properties/{id}": {
    parameters: [{ $ref: "#/components/parameters/PropertyId" }],
    get: {
      tags: ["Properties"],
      summary: "Get a property by id",
      operationId: "getPropertyById",
      responses: {
        "200": successResponse({ description: "Property fetched", data: propertyData, message: "Property fetched" }),
        "404": responseRef("NotFound"),
        "500": responseRef("InternalServerError"),
      },
    },
    put: {
      tags: ["Properties"],
      summary: "Update a property owned by the authenticated user",
      description:
        "The property must keep at least one image after the edit (kept existing images + newly uploaded files, minus removeImageIds). Uploaded files are verified as real images by signature.",
      operationId: "updateProperty",
      security: [{ cookieAuth: [] }],
      requestBody: {
        required: true,
        content: { "multipart/form-data": { schema: { $ref: "#/components/schemas/UpdatePropertyFormFields" } } },
      },
      responses: {
        "200": successResponse({ description: "Property updated", data: propertyData, message: "Property updated" }),
        "400": responseRef("BadRequest"),
        "401": responseRef("Unauthorized"),
        "403": responseRef("Forbidden"),
        "404": responseRef("NotFound"),
        "500": responseRef("InternalServerError"),
      },
    },
    delete: {
      tags: ["Properties"],
      summary: "Delete a property owned by the authenticated user",
      operationId: "deleteProperty",
      security: [{ cookieAuth: [] }],
      responses: {
        "200": successResponse({ description: "Property deleted", data: nullData, message: "Property deleted" }),
        "401": responseRef("Unauthorized"),
        "403": responseRef("Forbidden"),
        "404": responseRef("NotFound"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
} as const;
