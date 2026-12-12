import { z } from "zod";

export const emptyToUndefined = (value: unknown) =>
  value === undefined || value === null || value === "" ? undefined : value;

export const optionalNumber = (schema: z.ZodType<number>) =>
  z.preprocess(emptyToUndefined, schema.optional());

export const optionalString = z.preprocess(
  (value) => (typeof value === "string" && value.trim() === "" ? undefined : value),
  z.string().trim().optional()
);

export const paginationQuerySchema = z.object({
  page: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(10000).default(1)),
  limit: z.preprocess(emptyToUndefined, z.coerce.number().int().min(1).max(50).default(6)),
});

export const createSortSchema = <T extends readonly [string, ...string[]]>(sortValues: T) =>
  z.preprocess(emptyToUndefined, z.enum(sortValues).default(sortValues[0]));

/** Path-parameter UUID guard (ids are Postgres uuids; anything else is a client error, not a 500). */
export const uuidParamSchema = z.string().uuid();

export type PaginationQuery = z.infer<typeof paginationQuerySchema>;