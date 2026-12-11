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
  UpdateInquiryStatusRequest: {
    type: "object",
    required: ["status"],
    properties: {
      status: { $ref: "#/components/schemas/InquiryStatus" },
    },
  },
  InquiryPropertySummary: {
    type: "object",
    required: ["id", "title"],
    properties: {
      id: { type: "string", format: "uuid" },
      title: { type: "string", example: "Sunny 3BHK near metro" },
    },
  },
  OwnerInquiry: {
    type: "object",
    required: ["id", "name", "email", "message", "status", "createdAt", "property"],
    properties: {
      id: { type: "string", format: "uuid" },
      name: { type: "string", example: "Ravi Kumar" },
      email: { type: "string", format: "email", example: "ravi@example.com" },
      phone: { type: "string", nullable: true, example: "+919812345678" },
      message: {
        type: "string",
        example: "Is this property still available? I would like to schedule a visit this weekend.",
      },
      status: { $ref: "#/components/schemas/InquiryStatus" },
      createdAt: { type: "string", format: "date-time" },
      property: {
        nullable: true,
        allOf: [{ $ref: "#/components/schemas/InquiryPropertySummary" }],
      },
    },
  },
} as const;
