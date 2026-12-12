import { z } from "zod";
import { listingTypes, propertySortOptions, propertyTypes } from "@/constants/index.js";
import {
  createSortSchema,
  optionalNumber,
  optionalString,
  paginationQuerySchema,
} from "@/validators/shared/index.js";

const formBoolean = z.preprocess(
  (value) => value === true || value === "true" || value === "on",
  z.boolean()
);

// Bounds aligned with the DB columns (Decimal(12,2), Int) so invalid
// values fail validation with 400 instead of overflowing at insert.
const base = {
  title: z.string().trim().min(3).max(100),
  description: z.string().trim().min(10).max(5000),
  price: z.coerce.number().positive().max(9999999999.99),
  city: z.string().trim().min(2).max(100),
  address: z.string().trim().min(5).max(500),
  propertyType: z.enum(propertyTypes),
  listingType: z.enum(listingTypes),
  bedrooms: z.coerce.number().int().min(0).max(100),
  bathrooms: z.coerce.number().int().min(0).max(100),
  area: z.coerce.number().positive().max(1000000),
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
  listingType: z.preprocess(
    (value) => (value === "" ? undefined : value),
    z.enum(listingTypes).optional()
  ),
  bedrooms: optionalNumber(z.coerce.number().int().min(0).max(100)),
  bathrooms: optionalNumber(z.coerce.number().int().min(0).max(100)),
  sort: createSortSchema(propertySortOptions),
});

export type CreatePropertyInput = z.infer<typeof createPropertySchema>;
export type UpdatePropertyInput = z.infer<typeof updatePropertySchema>;
export type ListPropertyQuery = z.infer<typeof listPropertyQuerySchema>;