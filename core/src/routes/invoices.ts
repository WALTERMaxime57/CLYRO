//core/src/routes/invoices.ts
import { Router } from "express";
import { prisma } from "../prisma";
import PDFDocument from "pdfkit";
import type { Request, Response } from "express";

const router = Router();

// ————— EXPORT CSV —————
router.get("/export.csv", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const rows = await prisma.invoice.findMany({
    where: { userId },
    orderBy: { issuedAt: "desc" },
  });
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="invoices.csv"`);
  res.send(toCSV(rows));
});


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
  if (!rows.length) return "id,number,client,amountHT,tvaRate,amountTTC,status,issuedAt\n";
  const cols = ["id","number","client","amountHT","tvaRate","amountTTC","status","issuedAt"];
  const esc = (s: any) => `"${String(s ?? "").replaceAll('"','""')}"`;
  const head = cols.join(",");
  const body = rows.map(r => cols.map(c => esc(r[c])).join(",")).join("\n");
  return `${head}\n${body}\n`;
}

// ————— LIST (search + filters + pagination) —————
// GET /api/invoices?status=&q=&from=&to=&page=&limit=
router.get("/", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const { status, q, from, to } = req.query as {
    status?: string; q?: string; from?: string; to?: string;
  };
  const page = Math.max(1, parseInt(String((req.query as any).page ?? "1"), 10));
  const limit = Math.min(100, Math.max(1, parseInt(String((req.query as any).limit ?? "20"), 10)));
  const skip = (page - 1) * limit;

  const where: any = { userId };
  if (status) where.status = status;
  if (q) {
    where.OR = [
      { number: { contains: q, mode: "insensitive" } },
      { client: { contains: q, mode: "insensitive" } },
    ];
  }
  const gte = parseDate(from);
  const lte = parseDate(to);
  if (gte || lte) where.issuedAt = { ...(gte ? { gte } : {}), ...(lte ? { lte } : {}) };

  const [total, items] = await Promise.all([
    prisma.invoice.count({ where }),
    prisma.invoice.findMany({
      where,
      orderBy: { issuedAt: "desc" },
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

  const inv = await prisma.invoice.findFirst({
    where: { id: req.params.id, userId },
  });
  if (!inv) return res.status(404).json({ error: "NOT_FOUND" });
  res.json(inv);
});

// ————— CREATE —————
// body: { number, client, amountHT, tvaRate, issuedAt?, status? }
router.post("/", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const { number, client, amountHT, tvaRate, issuedAt, status } = req.body ?? {};
  const ht = parseNum(amountHT, 0);
  const tva = parseNum(tvaRate, 0);
  const amountTTC = Math.round((ht * (1 + tva / 100)) * 100) / 100;

  try {
    const created = await prisma.invoice.create({
      data: {
        number,
        client,
        amountHT: ht,
        tvaRate: tva,
        amountTTC,
        status: status ?? "PENDING",
        issuedAt: issuedAt ? new Date(issuedAt) : new Date(),
        userId,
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

  const id = req.params.id;
  const { number, client, amountHT, tvaRate, issuedAt, status } = req.body ?? {};
  const ht = amountHT != null ? parseNum(amountHT, 0) : undefined;
  const tva = tvaRate != null ? parseNum(tvaRate, 0) : undefined;

  // recalcul TTC si ht/tva fournis
  let amountTTC: number | undefined;
  if (ht != null || tva != null) {
    const current = await prisma.invoice.findFirst({ where: { id, userId } });
    if (!current) return res.status(404).json({ error: "NOT_FOUND" });
    const newHT = ht ?? Number(current.amountHT);
    const newTVA = tva ?? Number(current.tvaRate);
    amountTTC = Math.round((newHT * (1 + newTVA / 100)) * 100) / 100;
  }

  try {
    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        ...(number != null ? { number } : {}),
        ...(client != null ? { client } : {}),
        ...(ht != null ? { amountHT: ht } : {}),
        ...(tva != null ? { tvaRate: tva } : {}),
        ...(amountTTC != null ? { amountTTC } : {}),
        ...(issuedAt ? { issuedAt: new Date(issuedAt) } : {}),
        ...(status ? { status } : {}),
      },
    });
    res.json(updated);
  } catch (e: any) {
    res.status(400).json({ error: e?.message ?? "UPDATE_FAILED" });
  }
});

// ————— PATCH status —————
router.patch("/:id/status", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const { status } = req.body ?? {};
  if (!status) return res.status(400).json({ error: "MISSING_STATUS" });

  try {
    const updated = await prisma.invoice.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json(updated);
  } catch (e: any) {
    res.status(400).json({ error: e?.message ?? "STATUS_FAILED" });
  }
});

// ————— DUPLICATE —————
router.post("/:id/duplicate", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const src = await prisma.invoice.findFirst({ where: { id: req.params.id, userId } });
  if (!src) return res.status(404).json({ error: "NOT_FOUND" });

  const created = await prisma.invoice.create({
    data: {
      number: `${src.number}-COPY`,
      client: src.client,
      amountHT: Number(src.amountHT),
      tvaRate: Number(src.tvaRate),
      amountTTC: Number(src.amountTTC),
      status: "DRAFT",
      issuedAt: new Date(),
      userId,
    },
  });
  res.status(201).json(created);
});

// ————— DELETE —————
router.delete("/:id", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  try {
    await prisma.invoice.delete({ where: { id: req.params.id } });
    res.status(204).end();
  } catch (e: any) {
    res.status(404).json({ error: "NOT_FOUND" });
  }
});

// ————— PDF —————
router.get("/:id/pdf", async (req, res) => {
  const userId = requireUserId(req, res);
  if (!userId) return;

  const inv = await prisma.invoice.findFirst({ where: { id: req.params.id, userId } });
  if (!inv) return res.status(404).json({ error: "NOT_FOUND" });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="invoice-${inv.number}.pdf"`);

  const doc = new PDFDocument({ size: "A4", margin: 50 });
  doc.pipe(res);

  doc.fontSize(20).text("FACTURE", { align: "right" });
  doc.moveDown();
  doc.fontSize(12).text(`Numéro : ${inv.number}`);
  doc.text(`Client : ${inv.client}`);
  doc.text(`Date : ${new Date(inv.issuedAt).toLocaleDateString("fr-FR")}`);
  doc.text(`Statut : ${inv.status}`);
  doc.moveDown();

  doc.text(`Montant HT : ${Number(inv.amountHT).toFixed(2)} €`);
  doc.text(`TVA : ${Number(inv.tvaRate).toFixed(2)} %`);
  doc.text(`Montant TTC : ${Number(inv.amountTTC).toFixed(2)} €`);

  doc.end();
});

export default router;