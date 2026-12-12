import { AppError } from "@/middlewares/index.js";
import { HttpStatus, logMessages, propertyErrorMessages, uploadErrorMessages } from "@/constants/index.js";
import type { IPropertyRepository } from "@/repositories/interfaces/index.js";
import {
  mapProperty,
  type CreatePropertyDTO,
  type ListPropertyQuery,
  type UpdatePropertyDTO,
} from "@/dtos/property/index.js";
import type { IPropertyService } from "../interfaces/property.service.interface.js";
import { buildPaginationMeta } from "@/utils/pagination.util.js";
import { rankSimilarProperties } from "@/utils/property-similarity.util.js";
import { deleteCloudinaryImage } from "@/utils/cloudinary.util.js";

const SIMILAR_CANDIDATE_POOL_SIZE = 100;

const safeDeleteCloudImages = async (publicIds: (string | null | undefined)[]) => {
  await Promise.all(
    publicIds
      .filter((id): id is string => typeof id === "string" && id.length > 0 && !id.startsWith("http"))
      .map(async (id) => {
        try {
          await deleteCloudinaryImage(id);
        } catch (err) {
          console.error(logMessages.CLOUDINARY_DELETE_FAILED, id, err);
        }
      })
  );
};

export class PropertyService implements IPropertyService {
  constructor(private _repo: IPropertyRepository) {}

  async create(data: CreatePropertyDTO) {
    if (!data.images?.length) {
      throw new AppError(uploadErrorMessages.AT_LEAST_ONE_IMAGE_REQUIRED, HttpStatus.BAD_REQUEST);
    }
    const { role, ...rest } = data;
    const isFeatured = role === "ADMIN" ? rest.isFeatured : undefined;
    return mapProperty(await this._repo.create({ ...rest, isFeatured }));
  }

  async list(query: ListPropertyQuery) {
    const { items, total } = await this._repo.findAll(query);
    return {
      items: items.map(mapProperty),
      pagination: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async listFeatured(limit = 3) {
    return (await this._repo.findFeatured(limit)).map(mapProperty);
  }

  async listMine(ownerId: string, query: { page: number; limit: number }) {
    const { items, total } = await this._repo.findByOwner(ownerId, query);
    return {
      items: items.map(mapProperty),
      pagination: buildPaginationMeta(query.page, query.limit, total),
    };
  }

  async getById(id: string, requesterId?: string) {
    const p = await this._repo.findById(id);
    if (!p || (!p.isPublished && p.ownerId !== requesterId)) {
      throw new AppError(propertyErrorMessages.NOT_FOUND, HttpStatus.NOTFOUND);
    }
    return mapProperty(p);
  }

  async getSimilar(id: string, limit = 3, requesterId?: string) {
    const source = await this._repo.findById(id);
    if (!source || (!source.isPublished && source.ownerId !== requesterId)) {
      throw new AppError(propertyErrorMessages.NOT_FOUND, HttpStatus.NOTFOUND);
    }

    const candidates = await this._repo.findSimilarCandidates(source, SIMILAR_CANDIDATE_POOL_SIZE);
    const ranked = rankSimilarProperties(source, candidates, limit);

    if (ranked.length < limit) {
      const fallback = await this._repo.findFallbackProperties(
        [source.id, ...ranked.map((property) => property.id)],
        limit - ranked.length
      );
      return [...ranked, ...fallback].map(mapProperty);
    }

    return ranked.map(mapProperty);
  }

  async update(id: string, ownerId: string, data: UpdatePropertyDTO) {
    const p = await this._repo.findById(id);
    if (!p) throw new AppError(propertyErrorMessages.NOT_FOUND, HttpStatus.NOTFOUND);
    if (p.ownerId !== ownerId) throw new AppError(propertyErrorMessages.FORBIDDEN, HttpStatus.FORBIDDEN);

    const removeIds = new Set((data.removeImageIds ?? []) as string[]);
    const remainingImages = (p.images ?? []).filter((img: any) => !removeIds.has(img.id)).length;
    if (remainingImages + (data.images?.length ?? 0) < 1) {
      throw new AppError(uploadErrorMessages.AT_LEAST_ONE_IMAGE_REQUIRED, HttpStatus.BAD_REQUEST);
    }
    const toDelete = (p.images ?? []).filter((img: any) => removeIds.has(img.id)).map((img: any) => img.publicId);
    const { role, ...restData } = data;
    const gatedData = role === "ADMIN" ? restData : { ...restData, isFeatured: undefined };
    const updated = await this._repo.update(id, gatedData);
    await safeDeleteCloudImages(toDelete);

    return mapProperty(updated);
  }

  async remove(id: string, ownerId: string) {
    const p = await this._repo.findById(id);
    if (!p) throw new AppError(propertyErrorMessages.NOT_FOUND, HttpStatus.NOTFOUND);
    if (p.ownerId !== ownerId) throw new AppError(propertyErrorMessages.FORBIDDEN, HttpStatus.FORBIDDEN);
    await this._repo.delete(id);
    await this.safeDeleteCloudImages((p.images ?? []).map((img: any) => img.publicId));
  }

  private async safeDeleteCloudImages(publicIds: (string | null | undefined)[]) {
    await Promise.all(
      publicIds
        .filter((id): id is string => typeof id === "string" && id.length > 0 && !id.startsWith("http"))
        .map(async (id) => {
          try {
            await deleteCloudinaryImage(id);
          } catch (err) {
            console.error(logMessages.CLOUDINARY_DELETE_FAILED, id, err);
          }
        })
    );
  };
}