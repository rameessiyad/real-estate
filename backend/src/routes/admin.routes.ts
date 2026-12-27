import { Router } from "express";
import * as adminController from "../controllers/admin.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/admin.middleware";

import { validate, validateIds } from "../middleware/validation.middleware";
import { adminListingsQuery, adminUsersQuery, moderationSchema } from "../validations/admin.validation";

const router = Router();

// Every route here requires an authenticated ADMIN
router.use(authenticate, authorize("ADMIN"));

const id = validateIds("id");
const reason = validate(moderationSchema);

router.get("/stats", adminController.getStats);

router.get("/users", validate(adminUsersQuery), adminController.getUsers);
router.get("/users/:id", id, adminController.getUser);
router.post("/users/:id/suspend", id, reason, adminController.suspendUser);
router.post("/users/:id/reactivate", id, adminController.reactivateUser);

router.get("/listings", validate(adminListingsQuery), adminController.getListings);
router.post("/listings/:id/suspend", id, reason, adminController.suspendListing);
router.post("/listings/:id/restore", id, adminController.restoreListing);
router.delete("/listings/:id", id, reason, adminController.deleteListing);

export default router;
