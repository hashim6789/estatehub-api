import { InquiryController } from "@/controllers/implementations";
import { InquiryRepository, PropertyRepository } from "@/repositories/implementation";
import { InquiryService } from "@/services/implementations";

export function inquiryComposer() {
  const inquiryRepository = new InquiryRepository();
  const propertyRepository = new PropertyRepository();
  const service = new InquiryService(inquiryRepository, propertyRepository);
  return new InquiryController(service);
}
