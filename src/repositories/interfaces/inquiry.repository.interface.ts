import type { Inquiry, InquiryStatus } from "@/generated/prisma/client.js";
import type { CreateInquiryDTO, ListInquiryQuery } from "@/dtos/inquiry/index.js";
import type { PaginatedItems } from "@/dtos/shared/index.js";

export interface IInquiryRepository {
  create(data: CreateInquiryDTO): Promise<Inquiry>;
  /** Atomically creates unless a duplicate (same property + email since `since`) exists; null = duplicate. */
  createIfNotDuplicate(data: CreateInquiryDTO, since: Date): Promise<Inquiry | null>;
  findByOwner(ownerId: string, query: ListInquiryQuery): Promise<PaginatedItems<any>>;
  findById(id: string): Promise<any | null>;
  /** Conditional status update: only applies while the row is still in `current` status; null = race lost. */
  updateStatusConditional(id: string, current: InquiryStatus, next: InquiryStatus): Promise<any | null>;
}
