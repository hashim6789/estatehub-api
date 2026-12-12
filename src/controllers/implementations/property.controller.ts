import type { Request, Response } from "express";
import { AppError, assertImageFiles, extractParam, uploadedFiles, uploadedImages } from "@/middlewares";
import { HttpStatus, propertyResponseMessages, uploadErrorMessages } from "@/constants";
import { validateRequestBody, validateRequestQuery } from "@/utils";
import {
  createPropertySchema,
  listPropertyQuerySchema,
  updatePropertySchema,
} from "@/validators/property";
import type { IPropertyService } from "@/services/interfaces";

export class PropertyController {
  constructor(private readonly _service: IPropertyService) {}

  async create(req: Request, res: Response): Promise<void> {
    const result = validateRequestBody(createPropertySchema, req);
    if (!result.success) throw new AppError(result.message, HttpStatus.BAD_REQUEST);
    const files = uploadedFiles(req);
    if (!files.length) {
      throw new AppError(uploadErrorMessages.AT_LEAST_ONE_IMAGE_REQUIRED, HttpStatus.BAD_REQUEST);
    }
    assertImageFiles(files);
    const property = await this._service.create({
      ...result.data,
      ownerId: req.user!.userId,
      images: await uploadedImages(req),
    });
    res.status(HttpStatus.CREATED).json({ data: { property }, message: propertyResponseMessages.CREATE_SUCCESS });
  }

  async list(req: Request, res: Response): Promise<void> {
    const result = validateRequestQuery(listPropertyQuerySchema, req);
    if (!result.success) throw new AppError(result.message, HttpStatus.BAD_REQUEST);
    const { items, pagination } = await this._service.list(result.data);
    res.status(HttpStatus.OK).json({ data: { properties: items, pagination }, message: propertyResponseMessages.LIST_SUCCESS });
  }

  async listFeatured(req: Request, res: Response): Promise<void> {
    const requested = Number(req.query.limit);
    const limit = Number.isFinite(requested) && requested > 0 ? Math.min(Math.floor(requested), 12) : 3;
    const properties = await this._service.listFeatured(limit);
    res.status(HttpStatus.OK).json({ data: { properties }, message: propertyResponseMessages.FEATURED_LIST_SUCCESS });
  }

  async listMine(req: Request, res: Response): Promise<void> {
    const properties = await this._service.listMine(req.user!.userId);
    res.status(HttpStatus.OK).json({ data: { properties }, message: propertyResponseMessages.LIST_SUCCESS });
  }

  async listSimilar(req: Request, res: Response): Promise<void> {
    const requested = Number(req.query.limit);
    const limit = Number.isFinite(requested) && requested > 0 ? Math.min(Math.floor(requested), 12) : 3;
    const properties = await this._service.getSimilar(extractParam(req.params.id), limit);
    res.status(HttpStatus.OK).json({ data: { properties }, message: propertyResponseMessages.SIMILAR_LIST_SUCCESS });
  }

  async getById(req: Request, res: Response): Promise<void> {
    const property = await this._service.getById(extractParam(req.params.id));
    res.status(HttpStatus.OK).json({ data: { property }, message: propertyResponseMessages.GET_SUCCESS });
  }

  async update(req: Request, res: Response): Promise<void> {
    const result = validateRequestBody(updatePropertySchema, req);
    if (!result.success) throw new AppError(result.message, HttpStatus.BAD_REQUEST);
    const files = uploadedFiles(req);
    assertImageFiles(files);
    // The property must still have at least one image after this edit:
    // existing images kept (not marked for removal) + newly uploaded files.
    const existing = await this._service.getById(extractParam(req.params.id));
    const removeIds = new Set(result.data.removeImageIds ?? []);
    const remainingImages = (existing.images ?? []).filter((img: { id: string }) => !removeIds.has(img.id)).length;
    if (remainingImages + files.length < 1) {
      throw new AppError(uploadErrorMessages.AT_LEAST_ONE_IMAGE_REQUIRED, HttpStatus.BAD_REQUEST);
    }
    const property = await this._service.update(extractParam(req.params.id), req.user!.userId, {
      ...result.data,
      images: await uploadedImages(req),
    });
    res.status(HttpStatus.OK).json({ data: { property }, message: propertyResponseMessages.UPDATE_SUCCESS });
  }

  async remove(req: Request, res: Response): Promise<void> {
    await this._service.remove(extractParam(req.params.id), req.user!.userId);
    res.status(HttpStatus.OK).json({ data: null, message: propertyResponseMessages.DELETE_SUCCESS });
  }
}