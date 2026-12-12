import type { Inquiry, InquiryStatus } from "@/generated/prisma/client";
import type { CreateInquiryDTO, ListInquiryQuery } from "@/dtos/inquiry";
import type { PaginatedItems } from "@/dtos/shared";

export interface IInquiryRepository {
  create(data: CreateInquiryDTO): Promise<Inquiry>;
  findRecentDuplicate(propertyId: string, email: string, since: Date): Promise<Inquiry | null>;
  findByOwner(ownerId: string, query: ListInquiryQuery): Promise<PaginatedItems<any>>;
  findById(id: string): Promise<any | null>;
  updateStatus(id: string, status: InquiryStatus): Promise<any>;
}
