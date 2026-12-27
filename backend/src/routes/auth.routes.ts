import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validation.middleware";
import {
  signupSchema,
  loginSchema,
  changePasswordSchema,
  googleLoginSchema,
} from "../validations/auth.validation";

import { authLimiter } from "../middleware/security.middleware";

const router = Router();

router.post("/signup", authLimiter, validate(signupSchema), authController.signup);
router.post("/login", authLimiter, validate(loginSchema), authController.login);
router.post("/google", authLimiter, validate(googleLoginSchema), authController.googleLogin);
router.post("/logout", authController.logout);
router.get("/me", authenticate, authController.me);
router.post("/refresh", authController.refreshToken);
router.post(
  "/change-password",
  authLimiter,
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword,
);

export default router;
