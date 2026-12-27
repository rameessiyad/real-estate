import { NextFunction, Request, Response } from "express";
import { ZodError, ZodType, z } from "zod";
import { AppError } from "../utils/AppError";

/** Validates { body, query, params } and replaces them with the parsed values. */
export function validate(schema: ZodType) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      const parsed = schema.parse({ body: req.body, query: req.query, params: req.params }) as {
        body?: unknown;
        query?: Request["query"];
        params?: Request["params"];
      };
      if (parsed.body) req.body = parsed.body;
      if (parsed.query) req.query = parsed.query;
      if (parsed.params) Object.assign(req.params, parsed.params);
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const message = err.issues
          .map((e) => `${e.path.slice(1).join(".") || "request"}: ${e.message}`)
          .join(", ");
        return next(AppError.badRequest(message, "VALIDATION_ERROR"));
      }
      next(err);
    }
  };
}

/** Rejects malformed UUIDs in the named route parameters. */
export function validateIds(...names: string[]) {
  return validate(
    z.object({
      params: z.object(Object.fromEntries(names.map((n) => [n, z.string().uuid()]))).passthrough(),
    }),
  );
}
