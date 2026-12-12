import { Router } from "express";
import { apiRoutes } from "@/constants";
import authRouter from "./auth.router";
import inquiryRouter from "./inquiry.router";
import propertyRouter from "./property.router";

const router = Router();

router.use(apiRoutes.AUTH, authRouter);
router.use(apiRoutes.INQUIRIES, inquiryRouter);
router.use(apiRoutes.PROPERTIES, propertyRouter);

export default router;
