import { Router } from "express";
import * as contactController from "../controllers/contact.controller";
import { authenticate } from "../middleware/auth.middleware";

import { validate, validateIds } from "../middleware/validation.middleware";
import { messageLimiter } from "../middleware/security.middleware";
import { createContactSchema, updateContactSchema } from "../validations/contact.validation";

const router = Router();

router.post("/", messageLimiter, authenticate, validate(createContactSchema), contactController.create);
router.get("/sent", authenticate, contactController.getSent);
router.get("/received", authenticate, contactController.getReceived);
router.patch("/:id", authenticate, validateIds("id"), validate(updateContactSchema), contactController.updateStatus);

export default router;
