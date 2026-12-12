import type { Request, Response } from "express";
import { AppError, extractParam } from "@/middlewares/index.js";
import { HttpStatus, inquiryResponseMessages, inquiryValidationMessages } from "@/constants/index.js";
import { uuidParamSchema } from "@/validators/shared/index.js";
import { validateRequestBody, validateRequestQuery } from "@/utils/index.js";
import { createInquirySchema, listInquiryQuerySchema, updateInquiryStatusSchema } from "@/validators/inquiry/index.js";
import type { IInquiryService } from "@/services/interfaces/index.js";

export class InquiryController {
  constructor(private readonly _service: IInquiryService) {}

  async create(req: Request, res: Response): Promise<void> {
    const result = validateRequestBody(createInquirySchema, req);
    if (!result.success) throw new AppError(result.message, HttpStatus.BAD_REQUEST);

    const inquiry = await this._service.create({
      ...result.data,
      userId: req.user?.userId,
    });

    res.status(HttpStatus.CREATED).json({
      data: { inquiry },
      message: inquiryResponseMessages.CREATE_SUCCESS,
    });
  }

  async listMine(req: Request, res: Response): Promise<void> {
    const result = validateRequestQuery(listInquiryQuerySchema, req);
    if (!result.success) throw new AppError(result.message, HttpStatus.BAD_REQUEST);

    const { items, pagination } = await this._service.listForOwner(req.user!.userId, result.data);

    res.status(HttpStatus.OK).json({
      data: { inquiries: items, pagination },
      message: inquiryResponseMessages.LIST_SUCCESS,
    });
  }

  async updateStatus(req: Request, res: Response): Promise<void> {
    const result = validateRequestBody(updateInquiryStatusSchema, req);
    if (!result.success) throw new AppError(result.message, HttpStatus.BAD_REQUEST);

    const parsedId = uuidParamSchema.safeParse(extractParam(req.params.id));
    if (!parsedId.success) {
      throw new AppError(inquiryValidationMessages.INVALID_ID, HttpStatus.BAD_REQUEST);
    }

    const inquiry = await this._service.updateStatusForOwner(
      parsedId.data,
      req.user!.userId,
      result.data
    );

    res.status(HttpStatus.OK).json({
      data: { inquiry },
      message: inquiryResponseMessages.STATUS_UPDATE_SUCCESS,
    });
  }
}
