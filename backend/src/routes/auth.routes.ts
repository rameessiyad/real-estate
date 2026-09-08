import { Router } from "express";
import * as authController from "../controllers/auth.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validation.middleware";
import {
  signupSchema,
  loginSchema,
  changePasswordSchema,
} from "../validations/auth.validation";

const router = Router();

router.post("/signup", validate(signupSchema), authController.signup);
router.post("/login", validate(loginSchema), authController.login);
router.post("/google", authController.googleLogin);
router.post("/logout", authController.logout);
router.get("/me", authenticate, authController.me);
router.post("/refresh", authController.refreshToken);
router.post(
  "/change-password",
  authenticate,
  validate(changePasswordSchema),
  authController.changePassword,
);

export default router;
