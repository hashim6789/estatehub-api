import { prisma } from "@/configs/index.js";
import {
  imageCreates,
  propertyInclude,
  propertySortOrderBy,
  type CreatePropertyDTO,
  type ListPropertyQuery,
  type SimilarPropertySource,
  type UpdatePropertyDTO,
} from "@/dtos/property/index.js";
import type { Prisma } from "@/generated/prisma/client.js";
import { paginate } from "@/utils/index.js";
import type { IPropertyRepository } from "../interfaces/property.repository.interface.js";

export class PropertyRepository implements IPropertyRepository {
  async create(data: CreatePropertyDTO) {
    const { ownerId, images, removeImageIds, role: _role, ...rest } = data as any;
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
    const { page, limit, location, minPrice, maxPrice, propertyType, listingType, bedrooms, bathrooms, sort } = query;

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
    if (listingType) where.listingType = listingType;
    if (bedrooms !== undefined) where.bedrooms = { gte: bedrooms };
    if (bathrooms !== undefined) where.bathrooms = { gte: bathrooms };

    return paginate({
      page,
      limit,
      findMany: (args) =>
        prisma.property.findMany({
          where,
          include: propertyInclude,
          orderBy: [propertySortOrderBy[sort], { id: "desc" }],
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

  async findByOwner(ownerId: string, query: { page: number; limit: number }) {
    const where: Prisma.PropertyWhereInput = { ownerId };

    return paginate({
      page: query.page,
      limit: query.limit,
      findMany: (args) =>
        prisma.property.findMany({
          where,
          include: propertyInclude,
          orderBy: [{ createdAt: "desc" }, { id: "desc" }],
          ...args,
        }),
      count: () => prisma.property.count({ where }),
    });
  }

  async findById(id: string) {
    return prisma.property.findUnique({ where: { id }, include: propertyInclude });
  }

  async findSimilarCandidates(source: SimilarPropertySource, take: number) {
    const similarWhere: Prisma.PropertyWhereInput = {
      isPublished: true,
      id: { not: source.id },
      OR: [
        { city: { equals: source.city, mode: "insensitive" } },
        { propertyType: source.propertyType },
      ],
    };
    const orderBy: Prisma.PropertyOrderByWithRelationInput[] = [
      { isFeatured: "desc" },
      { createdAt: "desc" },
    ];

    // Prefilter in the DB by price band (±50%) and bedroom closeness (±1) so
    // the best-matching older listings aren't crowded out of the pool by
    // merely-newer ones; widen to the full city/type pool only if short.
    const sourcePrice = Number(source.price);
    const banded = await prisma.property.findMany({
      where: {
        ...similarWhere,
        price: { gte: sourcePrice * 0.5, lte: sourcePrice * 1.5 },
        bedrooms: { gte: Math.max(0, source.bedrooms - 1), lte: source.bedrooms + 1 },
      },
      include: propertyInclude,
      orderBy,
      take,
    });
    if (banded.length >= take) return banded;

    const broad = await prisma.property.findMany({
      where: {
        ...similarWhere,
        id: { notIn: [source.id, ...banded.map((p) => p.id)] },
      },
      include: propertyInclude,
      orderBy,
      take: take - banded.length,
    });

    return [...banded, ...broad];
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
    const { images, removeImageIds, role: _role, ...rest } = data as any;
    const toCreate = imageCreates(data);

    return prisma.$transaction(async (tx) => {
      if (removeImageIds?.length) {
        await tx.propertyImage.deleteMany({ where: { id: { in: removeImageIds }, propertyId: id } });
      }
      return tx.property.update({
        where: { id },
        data: {
          ...rest,
          ...(toCreate.length ? { images: { create: toCreate } } : {}),
        } as any,
        include: propertyInclude,
      });
    });
  }

  async delete(id: string) {
    await prisma.property.delete({ where: { id } });
  }
}