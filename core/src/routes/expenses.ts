import { Router } from "express";
import prisma from "../prisma";

const router = Router();
const toNum = (v: unknown, def = 0) => (Number.isFinite(Number(v)) ? Number(v) : def);

router.get("/", async (_req, res) => {
  try {
    const items = await prisma.expense.findMany({ orderBy: { date: "desc" } });
    res.json(items);
  } catch (e) { res.status(500).json({ error: "INTERNAL_ERROR" }); }
});

router.get("/stats", async (_req, res) => {
  try {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1);
    const [sum, withReceipt, withoutReceipt] = await Promise.all([
      prisma.expense.aggregate({ _sum: { amount: true }, where: { date: { gte: start, lt: end } } }),
      prisma.expense.count({ where: { date: { gte: start, lt: end }, receiptUrl: { not: null } } }),
      prisma.expense.count({
        where: { date: { gte: start, lt: end }, OR: [{ receiptUrl: null }, { receiptUrl: "" }] }
      }),
    ]);
    res.json({ monthTotal: Number(sum._sum.amount ?? 0), withReceipt, withoutReceipt });
  } catch (e) { res.status(500).json({ error: "INTERNAL_ERROR" }); }
});

router.post("/", async (req, res) => {
  try {
    const b = req.body ?? {};
    if (!b.label || !b.category || !b.userId) return res.status(400).json({ error: "MISSING_FIELDS" });
    const data = {
      label: String(b.label),
      category: String(b.category),
      amount: toNum(b.amount),
      tvaRate: b.tvaRate == null ? null : toNum(b.tvaRate),
      date: b.date ? new Date(b.date) : new Date(),
      receiptUrl: b.receiptUrl ?? null,
      userId: String(b.userId),
    };
    const exp = await prisma.expense.create({ data });
    res.status(201).json(exp);
  } catch (e) { res.status(500).json({ error: "INTERNAL_ERROR" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const b = req.body ?? {};
    const data: any = {};
    if (b.label !== undefined) data.label = String(b.label);
    if (b.category !== undefined) data.category = String(b.category);
    if (b.amount !== undefined) data.amount = toNum(b.amount);
    if (b.tvaRate !== undefined) data.tvaRate = b.tvaRate == null ? null : toNum(b.tvaRate);
    if (b.date !== undefined) data.date = new Date(b.date);
    if (b.receiptUrl !== undefined) data.receiptUrl = b.receiptUrl ?? null;
    const exp = await prisma.expense.update({ where: { id }, data });
    res.json(exp);
  } catch (e) { res.status(500).json({ error: "INTERNAL_ERROR" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await prisma.expense.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: "INTERNAL_ERROR" }); }
});

export default router;