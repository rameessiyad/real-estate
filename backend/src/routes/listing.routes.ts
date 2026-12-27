import { Router } from "express";
import * as listingController from "../controllers/listing.controller";
import { authenticate, attachUserIfPresent } from "../middleware/auth.middleware";
import { validate, validateIds } from "../middleware/validation.middleware";
import {
  createListingSchema,
  updateListingSchema,
  listingQuerySchema,
  listingStatusSchema,
  reorderImagesSchema,
  myListingsSchema,
} from "../validations/listing.validation";
import { uploadListingImages } from "../middleware/upload.middleware";
import { uploadLimiter } from "../middleware/security.middleware";

const router = Router();
const id = validateIds("id");

router.get("/", validate(listingQuerySchema), listingController.findMany);
router.get("/mine", authenticate, validate(myListingsSchema), listingController.findMine);
router.get("/:id", id, attachUserIfPresent, listingController.findById);

router.post("/", authenticate, validate(createListingSchema), listingController.create);
router.patch("/:id", authenticate, id, validate(updateListingSchema), listingController.update);
router.patch("/:id/status", authenticate, id, validate(listingStatusSchema), listingController.setStatus);
router.post("/:id/publish", authenticate, id, listingController.publish);
router.delete("/:id", authenticate, id, listingController.remove);

// Listing images
router.post(
  "/:id/images",
  uploadLimiter,
  authenticate,
  id,
  listingController.requireOwner,
  uploadListingImages,
  listingController.uploadImages,
);
router.delete("/:id/images/:imageId", authenticate, validateIds("id", "imageId"), listingController.deleteImage);
router.patch(
  "/:id/images/reorder",
  authenticate,
  id,
  validate(reorderImagesSchema),
  listingController.reorderImages,
);

export default router;
