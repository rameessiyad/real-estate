import { Router } from "express";
import * as listingController from "../controllers/listing.controller";
import { authenticate, attachUserIfPresent } from "../middleware/auth.middleware";
import { validate } from "../middleware/validation.middleware";
import { createListingSchema, updateListingSchema, listingQuerySchema } from "../validations/listing.validation";
import { uploadListingImages } from "../middleware/upload.middleware";

const router = Router();

router.get("/", validate(listingQuerySchema), listingController.findMany);
router.get("/:id", attachUserIfPresent, listingController.findById);

router.post("/", authenticate, validate(createListingSchema), listingController.create);
router.patch("/:id", authenticate, validate(updateListingSchema), listingController.update);
router.post("/:id/publish", authenticate, listingController.publish);
router.delete("/:id", authenticate, listingController.remove);

// Listing images
router.post("/:id/images", authenticate, uploadListingImages, listingController.uploadImages);
router.delete("/:id/images/:imageId", authenticate, listingController.deleteImage);
router.patch("/:id/images/reorder", authenticate, listingController.reorderImages);

export default router;
