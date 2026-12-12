import { prisma } from "@/configs";
import type { Inquiry, InquiryStatus, Prisma } from "@/generated/prisma/client";
import type { CreateInquiryDTO, ListInquiryQuery } from "@/dtos/inquiry";
import type { PaginatedItems } from "@/dtos/shared";
import { paginate } from "@/utils";
import type { IInquiryRepository } from "../interfaces/inquiry.repository.interface";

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

  async findRecentDuplicate(propertyId: string, email: string, since: Date): Promise<Inquiry | null> {
    return prisma.inquiry.findFirst({
      where: {
        propertyId,
        email: { equals: email, mode: "insensitive" },
        createdAt: { gte: since },
      },
      orderBy: { createdAt: "desc" },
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

  async updateStatus(id: string, status: InquiryStatus) {
    return prisma.inquiry.update({
      where: { id },
      data: { status },
      include: { property: { select: { id: true, title: true } } },
    });
  }
}
