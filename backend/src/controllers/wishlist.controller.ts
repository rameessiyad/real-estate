import { Request, Response, NextFunction } from "express";
import * as wishlistService from "../services/wishlist.service";
import { sendCreated, sendSuccess } from "../utils/response";

export async function add(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await wishlistService.addToWishlist(req.user!.userId, req.params.id);
    return sendCreated(res, result, "Added to wishlist");
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction) {
  try {
    await wishlistService.removeFromWishlist(req.user!.userId, req.params.id);
    return sendSuccess(res, null, "Removed from wishlist");
  } catch (err) {
    next(err);
  }
}

export async function getMyWishlist(req: Request, res: Response, next: NextFunction) {
  try {
    const { items, pagination } = await wishlistService.getMyWishlist(req.user!.userId, req.query);
    return sendSuccess(res, items, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}
