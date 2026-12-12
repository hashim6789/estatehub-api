import { prisma } from "@/configs";
import {
  imageCreates,
  propertyInclude,
  propertySortOrderBy,
  type CreatePropertyDTO,
  type ListPropertyQuery,
  type SimilarPropertySource,
  type UpdatePropertyDTO,
} from "@/dtos/property";
import type { Prisma } from "@/generated/prisma/client";
import { paginate } from "@/utils";
import type { IPropertyRepository } from "../interfaces/property.repository.interface";

export class PropertyRepository implements IPropertyRepository {
  async create(data: CreatePropertyDTO) {
    const { ownerId, images, removeImageIds, ...rest } = data as any;
    const toCreate = imageCreates(data);
    return prisma.property.create({
      data: {
        ...rest,
        owner: { connect: { id: ownerId } },
        ...(toCreate.length ? { images: { create: toCreate } } : {}),
      } as any,
      include: propertyInclude,
    });
  }

  async findAll(query: ListPropertyQuery) {
    const { page, limit, location, minPrice, maxPrice, propertyType, bedrooms, sort } = query;

    const where: Prisma.PropertyWhereInput = { isPublished: true };

    if (location) {
      where.OR = [
        { city: { contains: location, mode: "insensitive" } },
        { address: { contains: location, mode: "insensitive" } },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {
        ...(minPrice !== undefined ? { gte: minPrice } : {}),
        ...(maxPrice !== undefined ? { lte: maxPrice } : {}),
      };
    }

    if (propertyType) where.propertyType = propertyType;
    if (bedrooms !== undefined) where.bedrooms = { gte: bedrooms };

    return paginate({
      page,
      limit,
      findMany: (args) =>
        prisma.property.findMany({
          where,
          include: propertyInclude,
          orderBy: propertySortOrderBy[sort],
          ...args,
        }),
      count: () => prisma.property.count({ where }),
    });
  }

  async findFeatured(limit = 3) {
    return prisma.property.findMany({
      where: { isPublished: true, isFeatured: true },
      include: propertyInclude,
      orderBy: { createdAt: "desc" },
      take: limit,
    });
  }

  async findByOwner(ownerId: string) {
    return prisma.property.findMany({
      where: { ownerId },
      include: propertyInclude,
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(id: string) {
    return prisma.property.findUnique({ where: { id }, include: propertyInclude });
  }

  async findSimilarCandidates(source: SimilarPropertySource, take: number) {
    return prisma.property.findMany({
      where: {
        isPublished: true,
        id: { not: source.id },
        OR: [
          { city: { equals: source.city, mode: "insensitive" } },
          { propertyType: source.propertyType },
        ],
      },
      include: propertyInclude,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take,
    });
  }

  async findFallbackProperties(excludeIds: string[], take: number) {
    return prisma.property.findMany({
      where: {
        isPublished: true,
        ...(excludeIds.length ? { id: { notIn: excludeIds } } : {}),
      },
      include: propertyInclude,
      orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
      take,
    });
  }

  async update(id: string, data: UpdatePropertyDTO) {
    const { images, removeImageIds, ...rest } = data as any;
    const toCreate = imageCreates(data);
    if (removeImageIds?.length) {
      await prisma.propertyImage.deleteMany({ where: { id: { in: removeImageIds }, propertyId: id } });
    }
    return prisma.property.update({
      where: { id },
      data: {
        ...rest,
        ...(toCreate.length ? { images: { create: toCreate } } : {}),
      } as any,
      include: propertyInclude,
    });
  }

  async delete(id: string) {
    await prisma.property.delete({ where: { id } });
  }
}