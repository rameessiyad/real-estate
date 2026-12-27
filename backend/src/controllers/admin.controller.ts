import { Request, Response, NextFunction } from "express";
import * as adminService from "../services/admin.service";
import { sendSuccess } from "../utils/response";

export async function getStats(_req: Request, res: Response, next: NextFunction) {
  try {
    const stats = await adminService.getDashboardStats();
    return sendSuccess(res, stats);
  } catch (err) {
    next(err);
  }
}

export async function getUsers(req: Request, res: Response, next: NextFunction) {
  try {
    const { users, pagination } = await adminService.getUsers(req.query);
    return sendSuccess(res, users, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}

export async function getUser(req: Request, res: Response, next: NextFunction) {
  try {
    return sendSuccess(res, await adminService.getUser(req.params.id));
  } catch (err) {
    next(err);
  }
}

export async function suspendUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await adminService.setUserStatus(req.user!.userId, req.params.id, "SUSPENDED", req.body.reason);
    return sendSuccess(res, user, "User suspended");
  } catch (err) {
    next(err);
  }
}

export async function reactivateUser(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await adminService.setUserStatus(req.user!.userId, req.params.id, "ACTIVE");
    return sendSuccess(res, user, "User reactivated");
  } catch (err) {
    next(err);
  }
}

export async function getListings(req: Request, res: Response, next: NextFunction) {
  try {
    const { listings, pagination } = await adminService.getListings(req.query);
    return sendSuccess(res, listings, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}

export async function suspendListing(req: Request, res: Response, next: NextFunction) {
  try {
    const listing = await adminService.suspendListing(req.user!.userId, req.params.id, req.body.reason);
    return sendSuccess(res, listing, "Listing suspended");
  } catch (err) {
    next(err);
  }
}

export async function restoreListing(req: Request, res: Response, next: NextFunction) {
  try {
    const listing = await adminService.restoreListing(req.user!.userId, req.params.id);
    return sendSuccess(res, listing, "Listing restored");
  } catch (err) {
    next(err);
  }
}

export async function deleteListing(req: Request, res: Response, next: NextFunction) {
  try {
    await adminService.deleteListing(req.user!.userId, req.params.id, req.body.reason);
    return sendSuccess(res, null, "Listing deleted");
  } catch (err) {
    next(err);
  }
}
