import { Router } from "express";
import { authComposer } from "@/composers";
import { authEndpoints } from "@/constants";
import { authenticate } from "@/middlewares";

const router = Router();

const authController = authComposer();

// Auth routes
router.post(authEndpoints.REGISTER, authController.register.bind(authController));
router.post(authEndpoints.LOGIN, authController.login.bind(authController));
router.get(authEndpoints.ME, authenticate, authController.me.bind(authController));
router.post(authEndpoints.LOGOUT, authController.logout.bind(authController));
router.post(authEndpoints.REFRESH, authController.refresh.bind(authController));

export default router;