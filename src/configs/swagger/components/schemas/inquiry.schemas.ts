export const inquirySchemas = {
  InquiryStatus: { type: "string", enum: ["PENDING", "CONTACTED", "CLOSED"] },
  CreateInquiryRequest: {
    type: "object",
    required: ["propertyId", "name", "email", "message"],
    properties: {
      propertyId: { type: "string", format: "uuid", example: "8f2c1a4e-1234-4a5b-9c6d-0123456789ab" },
      name: { type: "string", minLength: 2, example: "Ravi Kumar" },
      email: { type: "string", format: "email", example: "ravi@example.com" },
      phone: { type: "string", maxLength: 20, example: "+919812345678" },
      message: {
        type: "string",
        minLength: 10,
        maxLength: 2000,
        example: "Is this property still available? I would like to schedule a visit this weekend.",
      },
    },
  },
  InquiryResponse: {
    type: "object",
    required: ["id", "status", "createdAt"],
    properties: {
      id: { type: "string", format: "uuid" },
      status: { $ref: "#/components/schemas/InquiryStatus" },
      createdAt: { type: "string", format: "date-time" },
    },
  },
} as const;
