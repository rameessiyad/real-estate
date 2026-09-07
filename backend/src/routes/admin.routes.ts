import { Router } from "express";
import * as adminController from "../controllers/admin.controller";
import { authenticate } from "../middleware/auth.middleware";
import { authorize } from "../middleware/admin.middleware";

const router = Router();

// Every route here requires an authenticated ADMIN
router.use(authenticate, authorize("ADMIN"));

router.get("/stats", adminController.getStats);

router.get("/users", adminController.getUsers);
router.post("/users/:id/suspend", adminController.suspendUser);
router.post("/users/:id/reactivate", adminController.reactivateUser);

router.get("/listings", adminController.getListings);
router.post("/listings/:id/suspend", adminController.suspendListing);
router.post("/listings/:id/restore", adminController.restoreListing);
router.delete("/listings/:id", adminController.deleteListing);

export default router;
