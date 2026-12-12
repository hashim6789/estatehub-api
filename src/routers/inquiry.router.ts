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
