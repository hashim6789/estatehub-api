import { InquiryController } from "@/controllers/implementations/index.js";
import { InquiryRepository, PropertyRepository } from "@/repositories/implementation/index.js";
import { InquiryService } from "@/services/implementations/index.js";

export function inquiryComposer() {
  const inquiryRepository = new InquiryRepository();
  const propertyRepository = new PropertyRepository();
  const service = new InquiryService(inquiryRepository, propertyRepository);
  return new InquiryController(service);
}
