import type { Prisma, Property } from "@/generated/prisma/client.js";
import type { CreatePropertyInput, ListPropertyQuery, UpdatePropertyInput } from "@/validators/property/index.js";
import type { PaginatedServiceResult } from "@/dtos/shared/index.js";

export type { ListPropertyQuery };

export type UploadedImage = { url: string; publicId: string | null; sortOrder: number };
export type CreatePropertyDTO = CreatePropertyInput & { ownerId: string; role?: string; images?: UploadedImage[] };
export type UpdatePropertyDTO = UpdatePropertyInput & { role?: string; images?: UploadedImage[] };
export type PropertyListResult = PaginatedServiceResult<any>;
export type SimilarPropertySource = Pick<Property, "id" | "city" | "propertyType" | "price" | "bedrooms">;

export const propertyInclude = {
  images: { orderBy: { sortOrder: "asc" as const } },
} satisfies Prisma.PropertyInclude;


export const propertySortOrderBy: Record<
  ListPropertyQuery["sort"],
  Prisma.PropertyOrderByWithRelationInput
> = {
  newest: { createdAt: "desc" },
  "low-to-high": { price: "asc" },
  "high-to-low": { price: "desc" },
};

export const imageCreates = (data: CreatePropertyDTO | UpdatePropertyDTO) => {
  const images = (data.images ?? []).filter(Boolean);
  return images.map((image, index) => ({
    url: image.url,
    publicId: image.publicId ?? null,
    sortOrder: image.sortOrder ?? index,
  }));
};

export function mapProperty(p: any) {
  return {
    ...p,
    price: typeof p.price === "object" && p.price?.toNumber ? p.price.toNumber() : Number(p.price),
  };
}