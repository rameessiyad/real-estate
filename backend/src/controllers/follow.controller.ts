import { Request, Response, NextFunction } from "express";
import * as followService from "../services/follow.service";
import { sendCreated, sendSuccess } from "../utils/response";

export async function follow(req: Request, res: Response, next: NextFunction) {
  try {
    const result = await followService.followUser(req.user!.userId, req.params.id);
    return sendCreated(res, result, "User followed");
  } catch (err) {
    next(err);
  }
}

export async function unfollow(req: Request, res: Response, next: NextFunction) {
  try {
    await followService.unfollowUser(req.user!.userId, req.params.id);
    return sendSuccess(res, null, "User unfollowed");
  } catch (err) {
    next(err);
  }
}

export async function getFollowers(req: Request, res: Response, next: NextFunction) {
  try {
    const { followers, pagination } = await followService.getFollowers(req.params.id, req.query);
    return sendSuccess(res, followers, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}

export async function getFollowing(req: Request, res: Response, next: NextFunction) {
  try {
    const { following, pagination } = await followService.getFollowing(req.params.id, req.query);
    return sendSuccess(res, following, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}
