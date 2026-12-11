import { Router } from "express";
import { inquiryComposer } from "@/composers";
import { inquiryEndpoints } from "@/constants";
import { authenticate, inquiryRateLimiter, optionalAuthenticate } from "@/middlewares";

const inquiryRouter = Router();
const controller = inquiryComposer();

inquiryRouter.post(
  inquiryEndpoints.CREATE,
  inquiryRateLimiter,
  optionalAuthenticate,
  controller.create.bind(controller)
);

// Inquiries received on the authenticated owner's own properties
inquiryRouter.get(
  inquiryEndpoints.MINE,
  authenticate,
  controller.listMine.bind(controller)
);

export default inquiryRouter;
