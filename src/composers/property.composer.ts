import { PropertyController } from "@/controllers/implementations";
import { PropertyRepository } from "@/repositories/implementation";
import { PropertyService } from "@/services/implementations";

export function propertyComposer() {
  const repository = new PropertyRepository();
  const service = new PropertyService(repository);
  return new PropertyController(service);
}