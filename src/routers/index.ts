import { Router } from "express";
import authRouter from "./auth.router";
import propertyRouter from "./property.router";

const router = Router();

router.use("/auth", authRouter);
router.use("/properties", propertyRouter);

export default router;