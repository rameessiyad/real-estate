import { Router } from "express";
import * as followController from "../controllers/follow.controller";
import { authenticate } from "../middleware/auth.middleware";

// Mounted at /api/users/:id/follow, /followers, /following
const router = Router({ mergeParams: true });

router.post("/follow", authenticate, followController.follow);
router.delete("/follow", authenticate, followController.unfollow);
router.get("/followers", followController.getFollowers);
router.get("/following", followController.getFollowing);

export default router;
