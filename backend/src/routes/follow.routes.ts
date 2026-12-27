import { Router } from "express";
import * as followController from "../controllers/follow.controller";
import { authenticate } from "../middleware/auth.middleware";
import { validateIds } from "../middleware/validation.middleware";

// Mounted at /api/users/:id/follow, /followers, /following
const router = Router({ mergeParams: true });
const id = validateIds("id");

router.post("/follow", authenticate, id, followController.follow);
router.delete("/follow", authenticate, id, followController.unfollow);
router.get("/followers", id, followController.getFollowers);
router.get("/following", id, followController.getFollowing);

export default router;
