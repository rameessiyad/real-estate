import { Router } from "express";
import * as service from "../services/notification.service";
import { authenticate } from "../middleware/auth.middleware";
import { validateIds } from "../middleware/validation.middleware";
import { sendSuccess } from "../utils/response";

const router = Router();
router.use(authenticate);

router.get("/", async (req, res, next) => {
  try {
    const { items, unread, pagination } = await service.getMyNotifications(req.user!.userId, req.query);
    return sendSuccess(res, { items, unread }, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
});

router.post("/read-all", async (req, res, next) => {
  try {
    await service.markAllAsRead(req.user!.userId);
    return sendSuccess(res, null, "All notifications marked as read");
  } catch (err) {
    next(err);
  }
});

router.patch("/:id/read", validateIds("id"), async (req, res, next) => {
  try {
    await service.markAsRead(req.user!.userId, req.params.id);
    return sendSuccess(res, null, "Notification marked as read");
  } catch (err) {
    next(err);
  }
});

export default router;
