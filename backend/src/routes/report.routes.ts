import { Router } from "express";
import * as reportController from "../controllers/report.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/admin.middleware";
import { validate, validateIds } from "../middleware/validation.middleware";
import { createReportSchema, updateReportSchema } from "../validations/report.validation";

import { messageLimiter } from "../middleware/security.middleware";
import { adminReportsQuery } from "../validations/admin.validation";

const router = Router();

router.post("/", messageLimiter, authenticate, validate(createReportSchema), reportController.create);

// Admin-only management
router.get("/", authenticate, authorize("ADMIN"), validate(adminReportsQuery), reportController.getAll);
router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validateIds("id"),
  validate(updateReportSchema),
  reportController.updateStatus
);

export default router;
