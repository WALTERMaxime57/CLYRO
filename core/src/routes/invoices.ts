import { Router } from "express";
import prisma from "../prisma";
import type { InvoiceStatus } from "@prisma/client";

const router = Router();
const toNum = (v: unknown, def = 0) => (Number.isFinite(Number(v)) ? Number(v) : def);

router.get("/", async (_req, res) => {
  try {
    const items = await prisma.invoice.findMany({ orderBy: { issuedAt: "desc" } });
    res.json(items);
  } catch (e) { res.status(500).json({ error: "INTERNAL_ERROR" }); }
});

router.get("/stats", async (_req, res) => {
  try {
    const [pending, paid, overdue, sum] = await Promise.all([
      prisma.invoice.count({ where: { status: "PENDING" } }),
      prisma.invoice.count({ where: { status: "PAID" } }),
      prisma.invoice.count({ where: { status: "OVERDUE" } }),
      prisma.invoice.aggregate({ _sum: { amountTTC: true } }),
    ]);
    res.json({ pending, paid, overdue, totalTTC: Number(sum._sum.amountTTC ?? 0) });
  } catch (e) { res.status(500).json({ error: "INTERNAL_ERROR" }); }
});

router.post("/", async (req, res) => {
  try {
    const b = req.body ?? {};
    if (!b.number || !b.client || !b.userId) return res.status(400).json({ error: "MISSING_FIELDS" });
    const data = {
      number: String(b.number),
      client: String(b.client),
      amountHT: toNum(b.amountHT),
      tvaRate: toNum(b.tvaRate),
      amountTTC: toNum(b.amountTTC),
      status: (b.status ?? "PENDING") as InvoiceStatus,
      issuedAt: b.issuedAt ? new Date(b.issuedAt) : new Date(),
      userId: String(b.userId),
    };
    const inv = await prisma.invoice.create({ data });
    res.status(201).json(inv);
  } catch (e) { res.status(500).json({ error: "INTERNAL_ERROR" }); }
});

router.patch("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const b = req.body ?? {};
    const data: any = {};
    if (b.number !== undefined) data.number = String(b.number);
    if (b.client !== undefined) data.client = String(b.client);
    if (b.amountHT !== undefined) data.amountHT = toNum(b.amountHT);
    if (b.tvaRate !== undefined) data.tvaRate = toNum(b.tvaRate);
    if (b.amountTTC !== undefined) data.amountTTC = toNum(b.amountTTC);
    if (b.status !== undefined) data.status = String(b.status) as InvoiceStatus;
    if (b.issuedAt !== undefined) data.issuedAt = new Date(b.issuedAt);
    const inv = await prisma.invoice.update({ where: { id }, data });
    res.json(inv);
  } catch (e) { res.status(500).json({ error: "INTERNAL_ERROR" }); }
});

router.delete("/:id", async (req, res) => {
  try {
    await prisma.invoice.delete({ where: { id: req.params.id } });
    res.json({ ok: true });
  } catch (e) { res.status(500).json({ error: "INTERNAL_ERROR" }); }
});

export default router;