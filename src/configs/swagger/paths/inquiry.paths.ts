import { responseRef, successResponse } from "../components/responses.js";

export const inquiryPaths = {
  "/inquiries": {
    post: {
      tags: ["Inquiries"],
      summary: "Create an inquiry for a published property",
      description:
        "Public endpoint (optionally authenticated — a valid accessToken cookie links the inquiry to that user). Rate-limited separately. Duplicate inquiries (same property + email within the dedupe window) return 409.",
      operationId: "createInquiry",
      requestBody: {
        required: true,
        content: { "application/json": { schema: { $ref: "#/components/schemas/CreateInquiryRequest" } } },
      },
      responses: {
        "201": successResponse({
          description: "Inquiry created",
          data: {
            type: "object",
            properties: { inquiry: { $ref: "#/components/schemas/InquiryResponse" } },
          },
          message: "Inquiry submitted successfully",
        }),
        "400": responseRef("BadRequest"),
        "404": responseRef("NotFound"),
        "409": responseRef("Conflict"),
        "429": responseRef("TooManyRequests"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
  "/inquiries/mine": {
    get: {
      tags: ["Inquiries"],
      summary: "List inquiries received on the authenticated owner's properties",
      operationId: "listMyInquiries",
      security: [{ cookieAuth: [] }],
      parameters: [
        { $ref: "#/components/parameters/Page" },
        { $ref: "#/components/parameters/Limit" },
        {
          name: "propertyId",
          in: "query",
          description: "Only inquiries for this property (must belong to the authenticated owner)",
          schema: { type: "string", format: "uuid" },
        },
        {
          name: "status",
          in: "query",
          schema: { $ref: "#/components/schemas/InquiryStatus" },
        },
      ],
      responses: {
        "200": successResponse({
          description: "Inquiries fetched successfully",
          data: {
            type: "object",
            properties: {
              inquiries: { type: "array", items: { $ref: "#/components/schemas/OwnerInquiry" } },
              pagination: { $ref: "#/components/schemas/PaginationMeta" },
            },
          },
          message: "Inquiries fetched successfully",
        }),
        "400": responseRef("BadRequest"),
        "401": responseRef("Unauthorized"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
  "/inquiries/{id}/status": {
    parameters: [
      {
        name: "id",
        in: "path",
        required: true,
        description: "Inquiry UUID",
        schema: { type: "string", format: "uuid" },
      },
    ],
    patch: {
      tags: ["Inquiries"],
      summary: "Update the status of an inquiry received on your property",
      description:
        "Status transitions must move forward only: PENDING -> CONTACTED or CLOSED, CONTACTED -> CLOSED. CLOSED is terminal. Backwards, same-status, or any transition out of CLOSED is rejected with 400.",
      operationId: "updateInquiryStatus",
      security: [{ cookieAuth: [] }],
      requestBody: {
        required: true,
        content: { "application/json": { schema: { $ref: "#/components/schemas/UpdateInquiryStatusRequest" } } },
      },
      responses: {
        "200": successResponse({
          description: "Inquiry status updated successfully",
          data: {
            type: "object",
            properties: { inquiry: { $ref: "#/components/schemas/OwnerInquiry" } },
          },
          message: "Inquiry status updated successfully",
        }),
        "400": responseRef("BadRequest"),
        "401": responseRef("Unauthorized"),
        "403": responseRef("Forbidden"),
        "404": responseRef("NotFound"),
        "500": responseRef("InternalServerError"),
      },
    },
  },
} as const;
