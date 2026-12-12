-- DropIndex
DROP INDEX "inquiries_email_idx";

-- DropIndex
DROP INDEX "inquiries_propertyId_idx";

-- DropIndex
DROP INDEX "properties_bedrooms_idx";

-- DropIndex
DROP INDEX "properties_city_idx";

-- DropIndex
DROP INDEX "properties_createdAt_idx";

-- DropIndex
DROP INDEX "properties_listingType_idx";

-- DropIndex
DROP INDEX "properties_price_idx";

-- DropIndex
DROP INDEX "properties_propertyType_idx";

-- DropIndex
DROP INDEX "users_email_idx";

-- CreateTable
CREATE TABLE "refresh_tokens" (
    "id" UUID NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" UUID NOT NULL,

    CONSTRAINT "refresh_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "refresh_tokens_tokenHash_key" ON "refresh_tokens"("tokenHash");

-- CreateIndex
CREATE INDEX "refresh_tokens_userId_idx" ON "refresh_tokens"("userId");

-- CreateIndex
CREATE INDEX "inquiries_propertyId_createdAt_idx" ON "inquiries"("propertyId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "inquiries_status_createdAt_idx" ON "inquiries"("status", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "properties_isPublished_createdAt_idx" ON "properties"("isPublished", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "properties_isPublished_price_idx" ON "properties"("isPublished", "price");

-- CreateIndex
CREATE INDEX "properties_isPublished_propertyType_listingType_price_idx" ON "properties"("isPublished", "propertyType", "listingType", "price");

-- CreateIndex
CREATE INDEX "properties_isPublished_isFeatured_createdAt_idx" ON "properties"("isPublished", "isFeatured", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "properties_isPublished_bedrooms_idx" ON "properties"("isPublished", "bedrooms");

-- AddForeignKey
ALTER TABLE "refresh_tokens" ADD CONSTRAINT "refresh_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
