import { responseRef, successResponse } from "../components/responses";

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
} as const;
