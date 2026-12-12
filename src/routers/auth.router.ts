import { Router } from "express";
import { authComposer } from "@/composers/index.js";
import { authEndpoints } from "@/constants/index.js";
import { authenticate, authRateLimiter } from "@/middlewares/index.js";

const router = Router();

const authController = authComposer();

router.post(authEndpoints.REGISTER, authRateLimiter, authController.register.bind(authController));
router.post(authEndpoints.LOGIN, authRateLimiter, authController.login.bind(authController));
router.get(authEndpoints.ME, authenticate, authController.me.bind(authController));
router.post(authEndpoints.LOGOUT, authController.logout.bind(authController));
router.post(authEndpoints.REFRESH, authRateLimiter, authController.refresh.bind(authController));

export default router;