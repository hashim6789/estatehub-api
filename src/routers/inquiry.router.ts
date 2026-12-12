import { Router } from "express";
import { inquiryComposer } from "@/composers/index.js";
import { inquiryEndpoints } from "@/constants/index.js";
import { authenticate, inquiryRateLimiter, optionalAuthenticate } from "@/middlewares/index.js";

const inquiryRouter = Router();
const controller = inquiryComposer();

inquiryRouter.post(
  inquiryEndpoints.CREATE,
  inquiryRateLimiter,
  optionalAuthenticate,
  controller.create.bind(controller)
);

inquiryRouter.get(
  inquiryEndpoints.MINE,
  authenticate,
  controller.listMine.bind(controller)
);

inquiryRouter.patch(
  inquiryEndpoints.STATUS,
  authenticate,
  controller.updateStatus.bind(controller)
);

export default inquiryRouter;
