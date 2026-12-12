import type {
  CreatePropertyDTO,
  ListPropertyQuery,
  PropertyListResult,
  UpdatePropertyDTO,
} from "@/dtos/property/index.js";

export interface IPropertyService {
  create(data: CreatePropertyDTO): Promise<any>;
  list(query: ListPropertyQuery): Promise<PropertyListResult>;
  listFeatured(limit?: number): Promise<any[]>;
  listMine(ownerId: string, query: { page: number; limit: number }): Promise<PropertyListResult>;
  getById(id: string, requesterId?: string): Promise<any>;
  getSimilar(id: string, limit?: number, requesterId?: string): Promise<any[]>;
  update(id: string, ownerId: string, data: UpdatePropertyDTO): Promise<any>;
  remove(id: string, ownerId: string): Promise<void>;
}