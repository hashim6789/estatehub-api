import { z } from "zod";
import {
  createSortSchema,
  optionalNumber,
  optionalString,
  paginationQuerySchema,
} from "@/validators/shared";

const propertyTypes = ["APARTMENT", "HOUSE", "VILLA", "LAND", "COMMERCIAL"] as const;
const listingTypes = ["SALE", "RENT"] as const;
const sortOptions = ["newest", "low-to-high", "high-to-low"] as const;

const formBoolean = z.preprocess(
  (value) => value === true || value === "true" || value === "on",
  z.boolean()
);

const base = {
  title: z.string().min(3),
  description: z.string().min(10),
  price: z.coerce.number().positive(),
  city: z.string().min(2),
  address: z.string().min(5),
  propertyType: z.enum(propertyTypes),
  listingType: z.enum(listingTypes),
  bedrooms: z.coerce.number().int().min(0),
  bathrooms: z.coerce.number().int().min(0),
  area: z.coerce.number().positive(),
  isFeatured: formBoolean.optional(),
  isPublished: formBoolean.optional(),
  removeImageIds: z.preprocess((v) => {
    if (v === undefined || v === null || v === "") return undefined;
    if (Array.isArray(v)) return v;
    if (typeof v === "string") { try { const p = JSON.parse(v); return Array.isArray(p) ? p : [v]; } catch { return [v]; } }
    return v;
  }, z.array(z.string()).optional()),
};

export const createPropertySchema = z.object(base);
export const updatePropertySchema = z.object(base).partial();

export const listPropertyQuerySchema = paginationQuerySchema.extend({
  location: optionalString,
  minPrice: optionalNumber(z.coerce.number().nonnegative()),
  maxPrice: optionalNumber(z.coerce.number().nonnegative()),
  propertyType: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.enum(propertyTypes).optional()
  ),
  bedrooms: optionalNumber(z.coerce.number().int().min(0)),
  sort: createSortSchema(sortOptions),
});

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
export type ListPropertyQuery = z.infer<typeof listPropertyQuerySchema>;