export type SimilarityProperty = {
  id?: string;
  city: string;
  propertyType: string;
  listingType: string;
  bedrooms: number;
  price: unknown;
  area: number;
  isFeatured?: boolean | null;
  createdAt?: string | Date | null;
};

const toFiniteNumber = (value: unknown): number => {
  if (typeof value === "number") return value;
  if (typeof value === "string") return Number(value);
  if (value && typeof value === "object" && "toNumber" in value) {
    const candidate = (value as { toNumber?: unknown }).toNumber;
    if (typeof candidate === "function") {
      return Number((candidate as () => unknown).call(value));
    }
  }
  return Number(value);
};

const withinRatio = (candidate: number, source: number, maxRatio: number): boolean =>
  source > 0 && Number.isFinite(candidate) && Math.abs(candidate - source) / source <= maxRatio;

const timestamp = (value: string | Date | null | undefined): number => {
  if (!value) return 0;
  const time = value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(time) ? time : 0;
};

/**
 * Content-based similarity score (max 110):
 * same city 40, same property type 25, same listing type 15,
 * bedrooms 10 (exact) / 5 (off by one), price band 10 (±20%) / 5 (±50%),
 * area band 5 (±30%), featured boost 5.
 */
export const scoreSimilarity = (source: SimilarityProperty, candidate: SimilarityProperty): number => {
  let score = 0;

  if (candidate.city.trim().toLowerCase() === source.city.trim().toLowerCase()) score += 40;
  if (candidate.propertyType === source.propertyType) score += 25;
  if (candidate.listingType === source.listingType) score += 15;

  const bedroomDiff = Math.abs(Number(candidate.bedrooms) - Number(source.bedrooms));
  if (bedroomDiff === 0) score += 10;
  else if (bedroomDiff === 1) score += 5;

  if (withinRatio(toFiniteNumber(candidate.price), toFiniteNumber(source.price), 0.2)) score += 10;
  else if (withinRatio(toFiniteNumber(candidate.price), toFiniteNumber(source.price), 0.5)) score += 5;

  if (withinRatio(Number(candidate.area), Number(source.area), 0.3)) score += 5;
  if (candidate.isFeatured) score += 5;

  return score;
};

/** Excludes the source itself, then ranks by score, featured flag, and recency. */
export const rankSimilarProperties = <T extends SimilarityProperty>(
  source: SimilarityProperty,
  candidates: readonly T[],
  limit: number
): T[] =>
  candidates
    .filter((candidate) => !source.id || candidate.id !== source.id)
    .map((candidate) => ({ candidate, score: scoreSimilarity(source, candidate) }))
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (Boolean(b.candidate.isFeatured) !== Boolean(a.candidate.isFeatured)) {
        return b.candidate.isFeatured ? 1 : -1;
      }
      const recency = timestamp(b.candidate.createdAt) - timestamp(a.candidate.createdAt);
      if (recency !== 0) return recency;
      return (a.candidate.id ?? "").localeCompare(b.candidate.id ?? "");
    })
    .slice(0, Math.max(0, limit))
    .map(({ candidate }) => candidate);
