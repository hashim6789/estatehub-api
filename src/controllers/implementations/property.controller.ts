import type { Request, Response } from "express";
import { AppError, assertImageFiles, extractParam, uploadedFiles, uploadedImages } from "@/middlewares/index.js";
import { HttpStatus, propertyErrorMessages, propertyResponseMessages, uploadErrorMessages } from "@/constants/index.js";
import { deleteCloudinaryImage, validateRequestBody, validateRequestQuery } from "@/utils/index.js";
import {
  createPropertySchema,
  listPropertyQuerySchema,
  updatePropertySchema,
} from "@/validators/property/index.js";
import { paginationQuerySchema, uuidParamSchema } from "@/validators/shared/index.js";
import type { IPropertyService } from "@/services/interfaces/index.js";
import type { UploadedImage } from "@/dtos/property/index.js";

export class PropertyController {
  constructor(private readonly _service: IPropertyService) {}

  private propertyId(req: Request): string {
    const parsed = uuidParamSchema.safeParse(extractParam(req.params.id));
    if (!parsed.success) {
      throw new AppError(propertyErrorMessages.INVALID_ID, HttpStatus.BAD_REQUEST);
    }
    return parsed.data;
  }

  /** Deletes freshly uploaded images when the DB write fails, so they don't orphan in Cloudinary. */
  private async compensateUploads(images: UploadedImage[]): Promise<void> {
    await Promise.allSettled(images.map((image) => deleteCloudinaryImage(image.publicId ?? "")));
  }

  async create(req: Request, res: Response): Promise<void> {
    const result = validateRequestBody(createPropertySchema, req);
    if (!result.success) throw new AppError(result.message, HttpStatus.BAD_REQUEST);
    const files = uploadedFiles(req);
    if (!files.length) {
      throw new AppError(uploadErrorMessages.AT_LEAST_ONE_IMAGE_REQUIRED, HttpStatus.BAD_REQUEST);
    }
    assertImageFiles(files);
    const uploaded = await uploadedImages(req);
    try {
      const property = await this._service.create({
        ...result.data,
        ownerId: req.user!.userId,
        role: req.user!.role,
        images: uploaded,
      });
      res.status(HttpStatus.CREATED).json({ data: { property }, message: propertyResponseMessages.CREATE_SUCCESS });
    } catch (err) {
      await this.compensateUploads(uploaded);
      throw err;
    }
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
    const result = validateRequestQuery(paginationQuerySchema, req);
    if (!result.success) throw new AppError(result.message, HttpStatus.BAD_REQUEST);
    const { items, pagination } = await this._service.listMine(req.user!.userId, result.data);
    res.status(HttpStatus.OK).json({ data: { properties: items, pagination }, message: propertyResponseMessages.LIST_SUCCESS });
  }

  async listSimilar(req: Request, res: Response): Promise<void> {
    const id = this.propertyId(req);
    const requested = Number(req.query.limit);
    const limit = Number.isFinite(requested) && requested > 0 ? Math.min(Math.floor(requested), 12) : 3;
    const properties = await this._service.getSimilar(id, limit, req.user?.userId);
    res.status(HttpStatus.OK).json({ data: { properties }, message: propertyResponseMessages.SIMILAR_LIST_SUCCESS });
  }

  async getById(req: Request, res: Response): Promise<void> {
    const property = await this._service.getById(this.propertyId(req), req.user?.userId);
    res.status(HttpStatus.OK).json({ data: { property }, message: propertyResponseMessages.GET_SUCCESS });
  }

  async update(req: Request, res: Response): Promise<void> {
    const result = validateRequestBody(updatePropertySchema, req);
    if (!result.success) throw new AppError(result.message, HttpStatus.BAD_REQUEST);
    const id = this.propertyId(req);
    const files = uploadedFiles(req);
    assertImageFiles(files);
    // Ownership + existence are established BEFORE uploading anything new.
    const existing = await this._service.getById(id, req.user!.userId);
    if (existing.ownerId !== req.user!.userId) {
      throw new AppError(propertyErrorMessages.FORBIDDEN, HttpStatus.FORBIDDEN);
    }
    const removeIds = new Set(result.data.removeImageIds ?? []);
    const remainingImages = (existing.images ?? []).filter((img: { id: string }) => !removeIds.has(img.id)).length;
    if (remainingImages + files.length < 1) {
      throw new AppError(uploadErrorMessages.AT_LEAST_ONE_IMAGE_REQUIRED, HttpStatus.BAD_REQUEST);
    }
    const uploaded = await uploadedImages(req);
    try {
      const property = await this._service.update(id, req.user!.userId, {
        ...result.data,
        role: req.user!.role,
        images: uploaded,
      });
      res.status(HttpStatus.OK).json({ data: { property }, message: propertyResponseMessages.UPDATE_SUCCESS });
    } catch (err) {
      await this.compensateUploads(uploaded);
      throw err;
    }
  }

  async remove(req: Request, res: Response): Promise<void> {
    await this._service.remove(this.propertyId(req), req.user!.userId);
    res.status(HttpStatus.OK).json({ data: null, message: propertyResponseMessages.DELETE_SUCCESS });
  }
}
