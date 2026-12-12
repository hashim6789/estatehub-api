import type { PaginationMeta } from "@/utils/pagination.util.js";

export type { PaginationMeta, PaginatedItems } from "@/utils/pagination.util.js";

export type PaginatedServiceResult<T> = {
  items: T[];
  pagination: PaginationMeta;
};