import { Router } from "express";
import { apiRoutes } from "@/constants/index.js";
import authRouter from "./auth.router.js";
import inquiryRouter from "./inquiry.router.js";
import propertyRouter from "./property.router.js";

const router = Router();

router.use(apiRoutes.AUTH, authRouter);
router.use(apiRoutes.INQUIRIES, inquiryRouter);
router.use(apiRoutes.PROPERTIES, propertyRouter);

export default router;
