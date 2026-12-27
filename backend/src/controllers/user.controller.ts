import { Request, Response, NextFunction } from "express";
import * as userService from "../services/user.service";
import { AppError } from "../utils/AppError";
import { sendSuccess } from "../utils/response";

export async function getByUsername(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await userService.getByUsername(req.params.username);
    return sendSuccess(res, user);
  } catch (err) {
    next(err);
  }
}

export async function updateMe(req: Request, res: Response, next: NextFunction) {
  try {
    const profile = await userService.updateMyProfile(req.user!.userId, req.body);
    return sendSuccess(res, profile, "Profile updated successfully");
  } catch (err) {
    next(err);
  }
}

export async function uploadProfileImage(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.file) throw AppError.badRequest("No image provided");
    const profile = await userService.updateProfileImage(req.user!.userId, req.file);
    return sendSuccess(res, profile, "Profile image updated");
  } catch (err) {
    next(err);
  }
}

export async function getListingsForUser(req: Request, res: Response, next: NextFunction) {
  try {
    const { listings, pagination } = await userService.getListingsForUser(req.params.username, req.query);
    return sendSuccess(res, listings, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}
