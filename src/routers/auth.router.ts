import { Router } from "express";
import { authComposer } from "@/composers";
import { authEndpoints } from "@/constants";

const router = Router();

const authController = authComposer();

// Auth routes
router.post(authEndpoints.REGISTER, authController.register);
router.post(authEndpoints.LOGIN, authController.login);

export default router;