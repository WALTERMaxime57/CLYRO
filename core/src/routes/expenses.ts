//core/src/routes/expenses.ts
import { Router } from "express";
import { prisma } from "../prisma";
import multer from "multer";
import fs from "fs";
import path from "path";
import type { Request, Response } from "express";

const router = Router();

// ————— Helpers —————
function requireUserId(req: Request, res: Response): string | undefined {
  const userId = req.header("x-user-id");
  if (!userId) {
    res.status(401).json({ error: "NO_USER" });
    return;
  }
  return userId;
}
function parseNum(v: any, d: number) {
  const n = Number(v);
  return Number.isFinite(n) ? n : d;
}
function parseDate(v?: string) {
  if (!v) return undefined;
  const t = new Date(v);
  return isNaN(+t) ? undefined : t;
}
function toCSV(rows: any[]): string {
  if (!rows.length) return "id,label,category,amount,tvaRate,date,receiptUrl\n";
  const cols = ["id","label","category","amount","tvaRate","date","receiptUrl"];
  const esc = (s: any) => `"${String(s ?? "").replaceAll('"','""')}"`;
  const head = cols.join(",");
  const body = rows.map(r => cols.map(c => esc(r[c])).join(",")).join("\n");
  return `${head}\n${body}\n`;
}

// ————— Upload storage —————
const uploadRoot = path.join(process.cwd(), "uploads", "receipts");
fs.mkdirSync(uploadRoot, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadRoot),
  filename: (_req, file, cb) => {
    const safe = file.originalname.replace(/[^\w.\-]+/g, "_");
    cb(null, `${Date.now()}_${safe}`);
  },
});
const upload = multer({ storage });

// ————— EXPORT CSV —————
router.get("/export.csv", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const rows = await prisma.expense.findMany({
    where: { userId },
    orderBy: { date: "desc" },
  });
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="expenses.csv"`);
  res.send(toCSV(rows));
});

// ————— LIST (search + filters + pagination) —————
// GET /api/expenses?category=&q=&from=&to=&page=&limit=
router.get("/", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const { category, q, from, to } = req.query as {
    category?: string; q?: string; from?: string; to?: string;
  };
  const page = Math.max(1, parseInt(String((req.query as any).page ?? "1"), 10));
  const limit = Math.min(100, Math.max(1, parseInt(String((req.query as any).limit ?? "20"), 10)));
  const skip = (page - 1) * limit;

  const where: any = { userId };
  if (category) where.category = category;
  if (q) {
    where.OR = [
      { label: { contains: q, mode: "insensitive" } },
      { category: { contains: q, mode: "insensitive" } },
    ];
  }
  const gte = parseDate(from);
  const lte = parseDate(to);
  if (gte || lte) where.date = { ...(gte ? { gte } : {}), ...(lte ? { lte } : {}) };

  const [total, items] = await Promise.all([
    prisma.expense.count({ where }),
    prisma.expense.findMany({
      where,
      orderBy: { date: "desc" },
      skip,
      take: limit,
    }),
  ]);

  res.json({ items, total, page, limit });
});

// --- STATS ---
// GET /expenses/stats  -> { total: number, month: number, count: number }
router.get("/stats", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const now = new Date();
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const endMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

  const [all, month] = await Promise.all([
    prisma.expense.aggregate({
      _sum: { amount: true },
      _count: { _all: true },
      where: { userId }
    }),
    prisma.expense.aggregate({
      _sum: { amount: true },
      where: {
        userId,
        date: { gte: startMonth, lte: endMonth }
      }
    }),
  ]);

  const total = Number(all._sum.amount ?? 0);
  const count = all._count._all ?? 0;
  const monthTotal = Number(month._sum.amount ?? 0);

  res.json({ total, month: monthTotal, count });
});


// ————— GET one —————
router.get("/:id", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const exp = await prisma.expense.findFirst({
    where: { id: req.params.id, userId },
  });
  if (!exp) return res.status(404).json({ error: "NOT_FOUND" });
  res.json(exp);
});

// ————— CREATE —————
// 1) JSON: { label, category, amount, tvaRate?, date? }
// 2) multipart/form-data (avec "receipt")
router.post("/", upload.single("receipt"), async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  // si multipart → champs dans req.body + fichier
  const isMultipart = req.is("multipart/form-data");
  const body = isMultipart ? req.body : (await (async () => req.body)());
  const file = (req as any).file as Express.Multer.File | undefined;

  const { label, category, amount, tvaRate, date } = body ?? {};
  try {
    const created = await prisma.expense.create({
      data: {
        label,
        category,
        amount: parseNum(amount, 0),
        tvaRate: tvaRate != null ? parseNum(tvaRate, 0) : null,
        date: date ? new Date(date) : new Date(),
        userId,
        ...(file ? { receiptUrl: `/uploads/receipts/${file.filename}` } : {}),
      },
    });
    res.status(201).json(created);
  } catch (e: any) {
    res.status(400).json({ error: e?.message ?? "CREATE_FAILED" });
  }
});

// ————— UPDATE —————
router.put("/:id", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const { label, category, amount, tvaRate, date } = req.body ?? {};
  try {
    const updated = await prisma.expense.update({
      where: { id: req.params.id },
      data: {
        ...(label != null ? { label } : {}),
        ...(category != null ? { category } : {}),
        ...(amount != null ? { amount: parseNum(amount, 0) } : {}),
        ...(tvaRate != null ? { tvaRate: parseNum(tvaRate, 0) } : {}),
        ...(date ? { date: new Date(date) } : {}),
      },
    });
    res.json(updated);
  } catch (e: any) {
    res.status(400).json({ error: e?.message ?? "UPDATE_FAILED" });
  }
});

// ————— DELETE —————
router.delete("/:id", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  try {
    await prisma.expense.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (e: any) {
    res.status(404).json({ error: "NOT_FOUND" });
  }
});

// ————— Upload / Remplacer justificatif —————
router.post("/:id/receipt", upload.single("receipt"), async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const file = (req as any).file as Express.Multer.File | undefined;
  if (!file) return res.status(400).json({ error: "NO_FILE" });

  const updated = await prisma.expense.update({
    where: { id: req.params.id },
    data: { receiptUrl: `/uploads/receipts/${file.filename}` },
  });
  res.json(updated);
});

// ————— Télécharger justificatif —————
router.get("/:id/receipt", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const exp = await prisma.expense.findFirst({ where: { id: req.params.id, userId } });
  if (!exp?.receiptUrl) return res.status(404).json({ error: "NO_RECEIPT" });

  const filePath = path.join(process.cwd(), exp.receiptUrl.replace(/^\//, ""));
  if (!fs.existsSync(filePath)) return res.status(404).json({ error: "FILE_MISSING" });

  res.sendFile(filePath);
});


export default router;