import { PropertyController } from "@/controllers/implementations/index.js";
import { PropertyRepository } from "@/repositories/implementation/index.js";
import { PropertyService } from "@/services/implementations/index.js";

export function propertyComposer() {
  const repository = new PropertyRepository();
  const service = new PropertyService(repository);
  return new PropertyController(service);
}