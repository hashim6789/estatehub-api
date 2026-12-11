import type {
  CreatePropertyDTO,
  ListPropertyQuery,
  PropertyListResult,
  UpdatePropertyDTO,
} from "@/dtos/property";

export interface IPropertyService {
  create(data: CreatePropertyDTO): Promise<any>;
  list(query: ListPropertyQuery): Promise<PropertyListResult>;
  listFeatured(limit?: number): Promise<any[]>;
  listMine(ownerId: string): Promise<any[]>;
  getById(id: string): Promise<any>;
  getSimilar(id: string, limit?: number): Promise<any[]>;
  update(id: string, ownerId: string, data: UpdatePropertyDTO): Promise<any>;
  remove(id: string, ownerId: string): Promise<void>;
}