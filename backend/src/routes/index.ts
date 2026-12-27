import { Router } from "express";

import authRoutes from "./auth.routes";
import userRoutes from "./user.routes";
import listingRoutes from "./listing.routes";
import likeRoutes from "./like.routes";
import wishlistRoutes from "./wishlist.routes";
import followRoutes from "./follow.routes";
import contactRoutes from "./contact.routes";
import notificationRoutes from "./notification.routes";
import reportRoutes from "./report.routes";
import adminRoutes from "./admin.routes";
import * as wishlistController from "../controllers/wishlist.controller";
import { authenticate } from "../middleware/auth.middleware";

import { getUserDashboard } from "../services/dashboard.service";
import { getMyWishlistIds } from "../services/wishlist.service";
import { sendSuccess } from "../utils/response";

const router = Router();

router.use("/auth", authRoutes);

router.get("/users/me/dashboard", authenticate, async (req, res, next) => {
  try {
    return sendSuccess(res, await getUserDashboard(req.user!.userId));
  } catch (err) {
    next(err);
  }
});
router.get("/users/me/wishlist/ids", authenticate, async (req, res, next) => {
  try {
    return sendSuccess(res, await getMyWishlistIds(req.user!.userId));
  } catch (err) {
    next(err);
  }
});

// /users/:username, /users/me, /users/:id/follow(ers), /users/:id/following
// NOTE: order matters - "me" and "me/wishlist" must resolve before the
// generic "/:username" route, so we declare them first.
router.get("/users/me/wishlist", authenticate, wishlistController.getMyWishlist);
router.use("/users/:id", followRoutes);
router.use("/users", userRoutes);

// /listings, /listings/:id, /listings/:id/images
router.use("/listings", listingRoutes);
// /listings/:id/like, /listings/:id/likes
router.use("/listings/:id/like", likeRoutes);
router.use("/listings/:id/likes", likeRoutes);
// /listings/:id/wishlist
router.use("/listings/:id/wishlist", wishlistRoutes);

router.use("/contact", contactRoutes);
router.use("/notifications", notificationRoutes);
router.use("/reports", reportRoutes);
router.use("/admin", adminRoutes);

export default router;
