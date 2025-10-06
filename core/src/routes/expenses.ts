import { Router } from "express";
import { prisma } from "../prisma";
import multer from "multer";
import fs from "fs";
import path from "path";

const router = Router();

function getUserId(req: any) {
  const userId = req.userId as string | undefined;
  if (!userId) throw Object.assign(new Error("NO_SESSION"), { status: 401 });
  return userId;
}
function num(v: any, d: number) {
  const n = Number(v); return Number.isFinite(n) ? n : d;
}
function date(v?: string) {
  if (!v) return undefined; const t = new Date(v); return isNaN(+t) ? undefined : t;
}

// upload
const uploadRoot = path.join(process.cwd(), "uploads", "receipts");
fs.mkdirSync(uploadRoot, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadRoot),
  filename: (_req, file, cb) => cb(null, `${Date.now()}_${file.originalname.replace(/[^\w.\-]+/g, "_")}`),
});
const upload = multer({ storage });

router.get("/", async (req, res) => {
  try {
    const userId = getUserId(req);
    const { category, q, from, to, page = "1", limit = "20" } = req.query as any;
    const p = Math.max(1, parseInt(String(page), 10));
    const l = Math.min(100, Math.max(1, parseInt(String(limit), 10)));
    const skip = (p - 1) * l;

    const where: any = { userId };
    if (category) where.category = category;
    if (q) where.OR = [{ label: { contains: q, mode: "insensitive" } }, { category: { contains: q, mode: "insensitive" } }];
    const gte = date(from), lte = date(to);
    if (gte || lte) where.date = { ...(gte ? { gte } : {}), ...(lte ? { lte } : {}) };

    const [total, items] = await Promise.all([
      prisma.expense.count({ where }),
      prisma.expense.findMany({ where, orderBy: { date: "desc" }, skip, take: l }),
    ]);
    res.json({ items, total, page: p, limit: l, userId });
  } catch (e: any) {
    res.status(e?.status ?? 400).json({ error: e?.message ?? "LIST_FAILED" });
  }
});

router.post("/", upload.single("receipt"), async (req, res) => {
  try {
    const userId = getUserId(req);
    const body = req.is("multipart/form-data") ? req.body : (req.body ?? {});
    const file = (req as any).file as Express.Multer.File | undefined;

    const { label, category, amount, tvaRate, date: d } = body ?? {};
    const created = await prisma.expense.create({
      data: {
        label,
        category,
        amount: num(amount, 0),
        tvaRate: tvaRate != null ? num(tvaRate, 0) : null,
        date: d ? new Date(d) : new Date(),
        userId,
        ...(file ? { receiptUrl: `/uploads/receipts/${file.filename}` } : {}),
      },
    });
    res.status(201).json({ ok: true, expense: created, userId });
  } catch (e: any) {
    res.status(e?.status ?? 400).json({ error: e?.message ?? "CREATE_FAILED" });
  }
});

export default router;