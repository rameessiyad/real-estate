import { Router } from "express";
import * as wishlistController from "../controllers/wishlist.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router({ mergeParams: true });

// Mounted at /api/listings/:id/wishlist
router.post("/", authenticate, wishlistController.add);
router.delete("/", authenticate, wishlistController.remove);

export default router;
