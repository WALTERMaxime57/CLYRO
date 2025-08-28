import { NextFunction, Request, Response } from "express";
import { prisma } from "../prisma";

export async function requirePlan(feature: "REPORTS_PDF"|"RECEIPT_UPLOAD"|"BULK_EXPORT"|"UNLIMITED") {
  return async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = req.headers["x-user-id"] as string | undefined; // on branchera l’auth après
      const user = userId ? await prisma.user.findUnique({ where: { id: userId } }) : null;
      const plan = user?.plan ?? "FREE";

      // règles de gating minimalistes
      const proOnly = ["REPORTS_PDF","UNLIMITED"];
      if (proOnly.includes(feature) && plan !== "PRO") {
        return res.status(402).json({ error: "Feature requires PRO plan" });
      }
      next();
    } catch (e: any) {
      res.status(500).json({ error: "Plan check failed", detail: e?.message });
    }
  };
}
