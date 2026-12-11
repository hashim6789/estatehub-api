import type {
  CreatePropertyDTO,
  ListPropertyQuery,
  SimilarPropertySource,
  UpdatePropertyDTO,
} from "@/dtos/property";
import type { PaginatedItems } from "@/dtos/shared";

export interface IPropertyRepository {
  create(data: CreatePropertyDTO): Promise<any>;
  findAll(query: ListPropertyQuery): Promise<PaginatedItems<any>>;
  findFeatured(limit?: number): Promise<any[]>;
  findByOwner(ownerId: string): Promise<any[]>;
  findById(id: string): Promise<any | null>;
  findSimilarCandidates(source: SimilarPropertySource, take: number): Promise<any[]>;
  findFallbackProperties(excludeIds: string[], take: number): Promise<any[]>;
  update(id: string, data: UpdatePropertyDTO): Promise<any>;
  delete(id: string): Promise<void>;
}