import { Request, Response, NextFunction, RequestHandler } from "express";
import * as listingService from "../services/listing.service";
import { sendCreated, sendSuccess } from "../utils/response";
import { AppError } from "../utils/AppError";
import { ListingQuery } from "../validations/listing.validation";

const handle =
  (fn: (req: Request, res: Response) => Promise<unknown>): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res).catch(next);
  };

export const create = handle(async (req, res) =>
  sendCreated(res, await listingService.create(req.user!.userId, req.body), "Listing created as draft"),
);

export const findMany = handle(async (req, res) => {
  const { listings, pagination } = await listingService.findMany(req.query as unknown as ListingQuery);
  return sendSuccess(res, listings, "Success", 200, pagination);
});

export const findMine = handle(async (req, res) => {
  const { listings, pagination } = await listingService.findMine(req.user!.userId, req.query);
  return sendSuccess(res, listings, "Success", 200, pagination);
});

export const findById = handle(async (req, res) =>
  sendSuccess(res, await listingService.findById(req.params.id, req.user)),
);

export const update = handle(async (req, res) =>
  sendSuccess(
    res,
    await listingService.update(req.params.id, req.user!.userId, req.body),
    "Listing updated successfully",
  ),
);

export const publish = handle(async (req, res) =>
  sendSuccess(res, await listingService.setStatus(req.params.id, req.user!.userId, "PUBLISHED"), "Listing published"),
);

export const setStatus = handle(async (req, res) =>
  sendSuccess(
    res,
    await listingService.setStatus(req.params.id, req.user!.userId, req.body.status),
    "Listing status updated",
  ),
);

export const remove = handle(async (req, res) => {
  await listingService.remove(req.params.id, req.user!.userId);
  return sendSuccess(res, null, "Listing deleted successfully");
});

/** Runs before multer, so non-owners can't make the server buffer files. */
export const requireOwner: RequestHandler = (req, _res, next) => {
  listingService.assertOwnership(req.params.id, req.user!.userId).then(() => next(), next);
};

export const uploadImages = handle(async (req, res) => {
  const files = (req.files as Express.Multer.File[]) ?? [];
  if (!files.length) throw AppError.badRequest("No images provided");
  const created = await listingService.uploadImages(req.params.id, req.user!.userId, files);
  return sendCreated(res, created, "Images uploaded successfully");
});

export const deleteImage = handle(async (req, res) => {
  await listingService.deleteImage(req.params.id, req.user!.userId, req.params.imageId);
  return sendSuccess(res, null, "Image removed");
});

export const reorderImages = handle(async (req, res) => {
  await listingService.reorderImages(req.params.id, req.user!.userId, req.body.order);
  return sendSuccess(res, null, "Images reordered");
});
