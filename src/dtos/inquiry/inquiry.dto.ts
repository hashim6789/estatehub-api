import type { Inquiry } from "@/generated/prisma/client.js";
import type { CreateInquiryInput, ListInquiryQuery, UpdateInquiryStatusInput } from "@/validators/inquiry/index.js";

export type { ListInquiryQuery, UpdateInquiryStatusInput };

export type CreateInquiryDTO = CreateInquiryInput & { userId?: string };
export type UpdateInquiryStatusDTO = UpdateInquiryStatusInput;
export type InquiryResponseDTO = Pick<Inquiry, "id" | "status" | "createdAt">;

export type InquiryPropertySummary = { id: string; title: string };

export type OwnerInquiryDTO = Pick<
  Inquiry,
  "id" | "name" | "email" | "phone" | "message" | "status" | "createdAt"
> & {
  property: InquiryPropertySummary | null;
};

type InquiryWithProperty = Inquiry & {
  property?: InquiryPropertySummary | null;
};

export function mapInquiryResponse(inquiry: Inquiry): InquiryResponseDTO {
  return {
    id: inquiry.id,
    status: inquiry.status,
    createdAt: inquiry.createdAt,
  };
}

export function mapOwnerInquiry(inquiry: InquiryWithProperty): OwnerInquiryDTO {
  return {
    id: inquiry.id,
    name: inquiry.name,
    email: inquiry.email,
    phone: inquiry.phone,
    message: inquiry.message,
    status: inquiry.status,
    createdAt: inquiry.createdAt,
    property: inquiry.property ?? null,
  };
}
