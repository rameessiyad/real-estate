import { Request, Response, NextFunction } from "express";
import * as likeService from "../services/like.service";
import { sendCreated, sendSuccess } from "../utils/response";

export async function like(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await likeService.likeListing(req.user!.userId, req.params.id);
    return sendCreated(res, result, "Listing liked");
  } catch (err) {
    next(err);
  }
}

export async function unlike(req: Request, res: Response, next: NextFunction) {
  try {
    await likeService.unlikeListing(req.user!.userId, req.params.id);
    return sendSuccess(res, null, "Like removed");
  } catch (err) {
    next(err);
  }
}

export async function getLikes(req: Request, res: Response, next: NextFunction) {
  try {
    const { likes, pagination } = await likeService.getListingLikes(req.params.id, req.query);
    return sendSuccess(res, likes, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}
