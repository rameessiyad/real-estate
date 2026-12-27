import { Router } from "express";
import * as userController from "../controllers/user.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validate } from "../middleware/validation.middleware";
import { updateProfileSchema } from "../validations/user.validation";
import { uploadProfileImage } from "../middleware/upload.middleware";

import { uploadLimiter } from "../middleware/security.middleware";

const router = Router();

router.get("/:username", userController.getByUsername);
router.get("/:username/listings", userController.getListingsForUser);

router.patch("/me", authenticate, validate(updateProfileSchema), userController.updateMe);
router.post("/me/avatar", uploadLimiter, authenticate, uploadProfileImage, userController.uploadProfileImage);

export default router;
