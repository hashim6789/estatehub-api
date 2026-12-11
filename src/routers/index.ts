import { Router } from "express";
import authRouter from "./auth.router";
import inquiryRouter from "./inquiry.router";
import propertyRouter from "./property.router";

const router = Router();

router.use("/auth", authRouter);
router.use("/inquiries", inquiryRouter);
router.use("/properties", propertyRouter);

export default router;