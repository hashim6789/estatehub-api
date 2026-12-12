export const propertyEndpoints = {
  BASE: "/",
  MINE: "/mine",
  FEATURED: "/featured",
  SIMILAR: "/:id/similar",
  BY_ID: "/:id",
} as const;

/** Mirrors the Prisma `PropertyType` enum (see `prisma/models/enums.prisma`). */
export const propertyTypes = ["APARTMENT", "HOUSE", "VILLA", "LAND", "COMMERCIAL"] as const;

/** Mirrors the Prisma `ListingType` enum (see `prisma/models/enums.prisma`). */
export const listingTypes = ["SALE", "RENT"] as const;

export const propertySortOptions = ["newest", "low-to-high", "high-to-low"] as const;

export const propertyErrorMessages = {
  NOT_FOUND: "Property not found",
  FORBIDDEN: "Forbidden",
  INVALID_ID: "Invalid property id",
} as const;

export const propertyResponseMessages = {
  CREATE_SUCCESS: "Property created",
  LIST_SUCCESS: "Properties fetched",
  FEATURED_LIST_SUCCESS: "Featured properties fetched",
  SIMILAR_LIST_SUCCESS: "Similar properties fetched",
  GET_SUCCESS: "Property fetched",
  UPDATE_SUCCESS: "Property updated",
  DELETE_SUCCESS: "Property deleted",
} as const;
