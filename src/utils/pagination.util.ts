export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type PaginationArgs = {
  skip: number;
  take: number;
};

export type PaginatedItems<T> = {
  items: T[];
  total: number;
};

export const paginationArgs = (page: number, limit: number): PaginationArgs => ({
  skip: (page - 1) * limit,
  take: limit,
});

export const buildPaginationMeta = (
  page: number,
  limit: number,
  total: number
): PaginationMeta => ({
  page,
  limit,
  total,
  totalPages: Math.max(1, Math.ceil(total / limit)),
});

type PaginateOptions<T> = {
  page: number;
  limit: number;
  findMany: (args: PaginationArgs) => Promise<T[]>;
  count: () => Promise<number>;
};

export const paginate = async <T>({
  page,
  limit,
  findMany,
  count,
}: PaginateOptions<T>): Promise<PaginatedItems<T>> => {
  const args = paginationArgs(page, limit);
  const [items, total] = await Promise.all([findMany(args), count()]);
  return { items, total };
};