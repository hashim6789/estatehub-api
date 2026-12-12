import { AppError } from "@/middlewares/index.js";
import {
  HttpStatus,
  INQUIRY_DUPLICATE_WINDOW_MS,
  inquiryErrorMessages,
  inquiryStatusTransitions,
} from "@/constants/index.js";
import {
  mapInquiryResponse,
  mapOwnerInquiry,
  type CreateInquiryDTO,
  type InquiryResponseDTO,
  type ListInquiryQuery,
  type OwnerInquiryDTO,
  type UpdateInquiryStatusDTO,
} from "@/dtos/inquiry/index.js";
import type { PaginatedServiceResult } from "@/dtos/shared/index.js";
import { buildPaginationMeta } from "@/utils/pagination.util.js";
import type { IInquiryRepository, IPropertyRepository } from "@/repositories/interfaces/index.js";
import type { IInquiryService } from "../interfaces/inquiry.service.interface.js";

export class InquiryService implements IInquiryService {
  constructor(
    private readonly _repo: IInquiryRepository,
    private readonly _propertyRepo: IPropertyRepository
  ) {}

  async create(data: CreateInquiryDTO): Promise<InquiryResponseDTO> {
    const property = await this._propertyRepo.findById(data.propertyId);
    if (!property || !property.isPublished) {
      throw new AppError(inquiryErrorMessages.PROPERTY_NOT_FOUND, HttpStatus.NOTFOUND);
    }

    const email = data.email.toLowerCase();
    const since = new Date(Date.now() - INQUIRY_DUPLICATE_WINDOW_MS);
    const inquiry = await this._repo.createIfNotDuplicate({ ...data, email }, since);
    if (!inquiry) {
      throw new AppError(inquiryErrorMessages.DUPLICATE, HttpStatus.CONFLICT);
    }

    return mapInquiryResponse(inquiry);
  }

  async listForOwner(
    ownerId: string,
    query: ListInquiryQuery
  ): Promise<PaginatedServiceResult<OwnerInquiryDTO>> {
    const { items, total } = await this._repo.findByOwner(ownerId, query);
    return {
      items: items.map(mapOwnerInquiry),
      pagination: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async updateStatusForOwner(
    inquiryId: string,
    ownerId: string,
    data: UpdateInquiryStatusDTO
  ): Promise<OwnerInquiryDTO> {
    const inquiry = await this._repo.findById(inquiryId);
    if (!inquiry) {
      throw new AppError(inquiryErrorMessages.NOT_FOUND, HttpStatus.NOTFOUND);
    }
    if (inquiry.property?.ownerId !== ownerId) {
      throw new AppError(inquiryErrorMessages.FORBIDDEN, HttpStatus.FORBIDDEN);
    }

    const allowedNextStatuses = inquiryStatusTransitions[
      inquiry.status as keyof typeof inquiryStatusTransitions
    ] as readonly string[];
    if (!allowedNextStatuses.includes(data.status)) {
      throw new AppError(inquiryErrorMessages.INVALID_STATUS_TRANSITION, HttpStatus.BAD_REQUEST);
    }

    const updated = await this._repo.updateStatusConditional(inquiryId, inquiry.status, data.status);
    if (!updated) {
      // Lost a concurrent-transition race: the status already moved on.
      throw new AppError(inquiryErrorMessages.INVALID_STATUS_TRANSITION, HttpStatus.BAD_REQUEST);
    }

    return mapOwnerInquiry(updated);
  }
}
