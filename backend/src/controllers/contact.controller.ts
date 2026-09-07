import { Request, Response, NextFunction } from "express";
import * as contactService from "../services/contact.service";
import { sendCreated, sendSuccess } from "../utils/response";

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const contact = await contactService.createContactRequest(req.user!.userId, req.body);
    return sendCreated(res, contact, "Message sent to seller");
  } catch (err) {
    next(err);
  }
}

export async function getSent(req: Request, res: Response, next: NextFunction) {
  try {
    const { items, pagination } = await contactService.getSentRequests(req.user!.userId, req.query);
    return sendSuccess(res, items, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}

export async function getReceived(req: Request, res: Response, next: NextFunction) {
  try {
    const { items, pagination } = await contactService.getReceivedRequests(req.user!.userId, req.query);
    return sendSuccess(res, items, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}

export async function updateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await contactService.updateStatus(req.params.id, req.user!.userId, req.body.status);
    return sendSuccess(res, updated, "Contact request updated");
  } catch (err) {
    next(err);
  }
}
