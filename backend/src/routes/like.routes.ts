import { Router } from "express";
import * as likeController from "../controllers/like.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validateIds } from "../middleware/validation.middleware";

// Mounted at /api/listings/:id/like(s)
const router = Router({ mergeParams: true });

router.use(validateIds("id"));

router.post("/", authenticate, likeController.like);
router.delete("/", authenticate, likeController.unlike);
router.get("/", likeController.getLikes);

export default router;
