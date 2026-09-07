import { Request, Response, NextFunction } from "express";
import * as listingService from "../services/listing.service";
import { sendCreated, sendSuccess } from "../utils/response";
import { prisma } from "../config/database";
import { AppError } from "../utils/AppError";

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const listing = await listingService.create(req.user!.userId, req.body);
    return sendCreated(res, listing, "Listing created as draft");
  } catch (err) {
    next(err);
  }
}

export async function findMany(req: Request, res: Response, next: NextFunction) {
  try {
    const { listings, pagination } = await listingService.findMany(req.query);
    return sendSuccess(res, listings, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}

export async function findById(req: Request, res: Response, next: NextFunction) {
  try {
    const listing = await listingService.findById(req.params.id, req.user?.userId);
    return sendSuccess(res, listing);
  } catch (err) {
    next(err);
  }
}

export async function update(req: Request, res: Response, next: NextFunction) {
  try {
    const listing = await listingService.update(req.params.id, req.user!.userId, req.body);
    return sendSuccess(res, listing, "Listing updated successfully");
  } catch (err) {
    next(err);
  }
}

export async function publish(req: Request, res: Response, next: NextFunction) {
  try {
    const listing = await listingService.publish(req.params.id, req.user!.userId);
    return sendSuccess(res, listing, "Listing published");
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await listingService.remove(req.params.id, req.user!.userId);
    return sendSuccess(res, null, "Listing deleted successfully");
  } catch (err) {
    next(err);
  }
}

// ---- Listing images ----

export async function uploadImages(req: Request, res: Response, next: NextFunction) {
  try {
    const files = (req.files as Express.Multer.File[]) ?? [];
    if (!files.length) throw AppError.badRequest("No images provided");

    // TODO: upload each file.buffer to Cloudinary/S3 and use the returned URL + publicId.
    const created = await prisma.listingImage.createMany({
      data: files.map((file, index) => ({
        listingId: req.params.id,
        url: `https://placeholder.example.com/${file.originalname}`,
        order: index,
      })),
    });

    return sendCreated(res, created, "Images uploaded successfully");
  } catch (err) {
    next(err);
  }
}

export async function deleteImage(req: Request, res: Response, next: NextFunction) {
  try {
    await prisma.listingImage.delete({ where: { id: req.params.imageId } });
    return sendSuccess(res, null, "Image removed");
  } catch (err) {
    next(err);
  }
}

export async function reorderImages(req: Request, res: Response, next: NextFunction) {
  try {
    const { order } = req.body as { order: Array<{ id: string; order: number }> };
    await prisma.$transaction(
      order.map((item) =>
        prisma.listingImage.update({ where: { id: item.id }, data: { order: item.order } })
      )
    );
    return sendSuccess(res, null, "Images reordered");
  } catch (err) {
    next(err);
  }
}
