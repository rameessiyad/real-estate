import { Router } from "express";
import * as likeController from "../controllers/like.controller";
import { authenticate } from "../middleware/auth.middleware";

// Mounted at /api/listings/:id/like(s)
const router = Router({ mergeParams: true });

router.post("/", authenticate, likeController.like);
router.delete("/", authenticate, likeController.unlike);
router.get("/", likeController.getLikes);

export default router;
