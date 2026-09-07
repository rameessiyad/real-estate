import { Router } from "express";
import * as reportController from "../controllers/report.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/admin.middleware";
import { validate } from "../middleware/validation.middleware";
import { createReportSchema, updateReportSchema } from "../validations/report.validation";

const router = Router();

router.post("/", authenticate, validate(createReportSchema), reportController.create);

// Admin-only management
router.get("/", authenticate, authorize("ADMIN"), reportController.getAll);
router.patch(
  "/:id",
  authenticate,
  authorize("ADMIN"),
  validate(updateReportSchema),
  reportController.updateStatus
);

export default router;
