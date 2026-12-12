import { prisma } from "@/configs/index.js";
import type { Inquiry, InquiryStatus, Prisma } from "@/generated/prisma/client.js";
import type { CreateInquiryDTO, ListInquiryQuery } from "@/dtos/inquiry/index.js";
import type { PaginatedItems } from "@/dtos/shared/index.js";
import { paginate } from "@/utils/index.js";
import type { IInquiryRepository } from "../interfaces/inquiry.repository.interface.js";

export class InquiryRepository implements IInquiryRepository {
  async create(data: CreateInquiryDTO): Promise<Inquiry> {
    const { propertyId, userId, ...rest } = data;

    return prisma.inquiry.create({
      data: {
        ...rest,
        property: { connect: { id: propertyId } },
        ...(userId ? { user: { connect: { id: userId } } } : {}),
      },
    });
  }

  async createIfNotDuplicate(data: CreateInquiryDTO, since: Date): Promise<Inquiry | null> {
    const { propertyId, userId, ...rest } = data;

    return prisma.$transaction(async (tx) => {
      // Serialize concurrent submissions for the same property+email so the
      // check-then-create below cannot race two inserts through.
      await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`${propertyId}:${data.email.toLowerCase()}`}))`;

      const duplicate = await tx.inquiry.findFirst({
        where: {
          propertyId,
          email: { equals: data.email, mode: "insensitive" },
          createdAt: { gte: since },
        },
        orderBy: { createdAt: "desc" },
      });
      if (duplicate) return null;

      return tx.inquiry.create({
        data: {
          ...rest,
          property: { connect: { id: propertyId } },
          ...(userId ? { user: { connect: { id: userId } } } : {}),
        },
      });
    });
  }

  async findByOwner(ownerId: string, query: ListInquiryQuery): Promise<PaginatedItems<any>> {
    const where: Prisma.InquiryWhereInput = {
      property: { ownerId },
      ...(query.propertyId ? { propertyId: query.propertyId } : {}),
      ...(query.status ? { status: query.status } : {}),
    };

    return paginate({
      page: query.page,
      limit: query.limit,
      findMany: (args) =>
        prisma.inquiry.findMany({
          where,
          include: { property: { select: { id: true, title: true } } },
          orderBy: { createdAt: "desc" },
          ...args,
        }),
      count: () => prisma.inquiry.count({ where }),
    });
  }

  async findById(id: string) {
    return prisma.inquiry.findUnique({
      where: { id },
      include: { property: { select: { id: true, title: true, ownerId: true } } },
    });
  }

  async updateStatusConditional(id: string, current: InquiryStatus, next: InquiryStatus) {
    const result = await prisma.inquiry.updateMany({
      where: { id, status: current },
      data: { status: next },
    });
    if (result.count === 0) return null;

    return prisma.inquiry.findUnique({
      where: { id },
      include: { property: { select: { id: true, title: true } } },
    });
  }
}
