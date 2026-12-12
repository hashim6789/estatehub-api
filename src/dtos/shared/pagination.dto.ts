import type { PaginationMeta } from "@/utils/pagination.util";

export type { PaginationMeta, PaginatedItems } from "@/utils/pagination.util";

export type PaginatedServiceResult<T> = {
  items: T[];
  pagination: PaginationMeta;
};