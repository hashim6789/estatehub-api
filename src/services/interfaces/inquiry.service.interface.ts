import type {
  CreateInquiryDTO,
  InquiryResponseDTO,
  ListInquiryQuery,
  OwnerInquiryDTO,
  UpdateInquiryStatusDTO,
} from "@/dtos/inquiry";
import type { PaginatedServiceResult } from "@/dtos/shared";

export interface IInquiryService {
  create(data: CreateInquiryDTO): Promise<InquiryResponseDTO>;
  listForOwner(ownerId: string, query: ListInquiryQuery): Promise<PaginatedServiceResult<OwnerInquiryDTO>>;
  updateStatusForOwner(inquiryId: string, ownerId: string, data: UpdateInquiryStatusDTO): Promise<OwnerInquiryDTO>;
}
