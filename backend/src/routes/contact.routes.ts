import { Router } from "express";
import * as contactController from "../controllers/contact.controller";
import { authenticate } from "../middleware/auth.middleware";

const router = Router();

router.post("/", authenticate, contactController.create);
router.get("/sent", authenticate, contactController.getSent);
router.get("/received", authenticate, contactController.getReceived);
router.patch("/:id", authenticate, contactController.updateStatus);

export default router;
