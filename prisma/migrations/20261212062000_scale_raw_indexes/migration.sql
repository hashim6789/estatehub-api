-- Raw-SQL-only indexes/constraints (not expressible in the Prisma schema):
-- trigram GIN indexes make case-insensitive `contains` location search indexable,
-- the expression index serves the inquiry duplicate check (propertyId + lower(email)),
-- and CHECK constraints mirror the API validation bounds at the DB level.

CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE INDEX IF NOT EXISTS "properties_city_trgm_idx"
  ON "properties" USING gin (lower("city") gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "properties_address_trgm_idx"
  ON "properties" USING gin (lower("address") gin_trgm_ops);

CREATE INDEX IF NOT EXISTS "inquiries_property_email_created_idx"
  ON "inquiries" ("propertyId", (lower("email")), "createdAt" DESC);

ALTER TABLE "properties"
  ADD CONSTRAINT "properties_price_positive" CHECK ("price" > 0),
  ADD CONSTRAINT "properties_area_positive" CHECK ("area" > 0),
  ADD CONSTRAINT "properties_bedrooms_nonnegative" CHECK ("bedrooms" >= 0),
  ADD CONSTRAINT "properties_bathrooms_nonnegative" CHECK ("bathrooms" >= 0);
