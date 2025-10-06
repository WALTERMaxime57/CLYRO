import type { NextFunction, Request, Response } from "express";
import { parse as parseCookie } from "cookie";
import jwt from "jsonwebtoken";

const COOKIE_NAME = "session";
const JWT_SECRET = process.env.BETTER_AUTH_SECRET || "dev-secret-change-me";

export function sessionUser(req: Request, _res: Response, next: NextFunction) {
  // 1) Header prioritaire (injecté par le proxy Next)
  const headerUserId = req.header("x-user-id");
  if (headerUserId && typeof headerUserId === "string") {
    (req as any).userId = headerUserId;
    return next();
  }

  // 2) Cookie JWT fallback
  try {
    const cookieHeader = req.headers.cookie || "";
    const cookies = parseCookie(cookieHeader);
    const token = cookies[COOKIE_NAME];
    if (token) {
      const payload = jwt.verify(token, JWT_SECRET) as any;
      const userId = payload?.sub;
      if (typeof userId === "string" && userId.length > 0) {
        (req as any).userId = userId;
      }
    }
  } catch {
    // ignore
  }
  next();
}