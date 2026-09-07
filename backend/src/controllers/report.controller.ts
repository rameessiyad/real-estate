import { Request, Response, NextFunction } from "express";
import * as reportService from "../services/report.service";
import { sendCreated, sendSuccess } from "../utils/response";

export async function create(req: Request, res: Response, next: NextFunction) {
  try {
    const report = await reportService.createReport(req.user!.userId, req.body);
    return sendCreated(res, report, "Report submitted");
  } catch (err) {
    next(err);
  }
}

// Admin only
export async function getAll(req: Request, res: Response, next: NextFunction) {
  try {
    const { reports, pagination } = await reportService.getAllReports(req.query);
    return sendSuccess(res, reports, "Success", 200, pagination);
  } catch (err) {
    next(err);
  }
}

// Admin only
export async function updateStatus(req: Request, res: Response, next: NextFunction) {
  try {
    const updated = await reportService.updateReportStatus(req.params.id, req.user!.userId, req.body.status);
    return sendSuccess(res, updated, "Report updated");
  } catch (err) {
    next(err);
  }
}
