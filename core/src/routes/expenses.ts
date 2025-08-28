// core/src/routes/expenses.ts
import { Router } from "express";
import { prisma } from "../prisma";
import multer from "multer";
import path from "path";
import PDFDocument from "pdfkit";

// --- Initialisation du router
export const expensesRouter = Router();

// --- Config Multer pour upload justificatifs
const storage = multer.diskStorage({
  destination: (_req, _file, cb) =>
    cb(null, path.join(__dirname, "..", "..", "uploads", "receipts")),
  filename: (_req, file, cb) => {
    const unique = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const ext = path.extname(file.originalname);
    cb(null, `receipt-${unique}${ext}`);
  },
});
const upload = multer({ storage });

// Typage request avec multer
import { Request } from "express";
interface MulterRequest extends Request {
  file?: Express.Multer.File;
}

// --- GET toutes les dépenses
expensesRouter.get("/", async (_req, res) => {
  const expenses = await prisma.expense.findMany({
    orderBy: { date: "desc" },
  });
  res.json(expenses);
});

// --- POST nouvelle dépense
expensesRouter.post("/", async (req, res) => {
  const { label, category, amount, tvaRate } = req.body;
  try {
    const exp = await prisma.expense.create({
      data: {
        label,
        category,
        amount,
        tvaRate,
        date: new Date(),
      },
    });
    res.json(exp);
  } catch (e: any) {
    res.status(500).json({ error: "Failed to create expense", detail: e?.message });
  }
});

// --- Upload justificatif
expensesRouter.post("/:id/receipt", upload.single("file"), async (req: MulterRequest, res) => {
  const { id } = req.params;
  if (!req.file) return res.status(400).json({ error: "No file" });
  const url = `/uploads/receipts/${req.file.filename}`;
  try {
    const updated = await prisma.expense.update({
      where: { id },
      data: { receiptUrl: url },
    });
    res.json(updated);
  } catch (e: any) {
    res.status(500).json({ error: "Failed to save receipt", detail: e?.message });
  }
});

// --- Rapport PDF dépenses (par mois)
expensesRouter.get("/report", async (req, res) => {
  const month = String(req.query.month || "");
  const [y, m] = month.split("-").map(Number);
  if (!y || !m) return res.status(400).json({ error: "month=YYYY-MM required" });

  const start = new Date(y, m - 1, 1);
  const end = new Date(y, m, 0, 23, 59, 59);

  const items = await prisma.expense.findMany({
    where: { date: { gte: start, lte: end } },
    orderBy: { date: "asc" },
  });
  const total = items.reduce((s, e) => s + Number(e.amount || 0), 0);

  const doc = new PDFDocument({ size: "A4", margin: 48 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="depenses-${month}.pdf"`);
  doc.pipe(res);

  doc.fontSize(18).text(`Rapport des dépenses — ${month}`, { align: "left" });
  doc.moveDown();
  doc.fontSize(11).text(`Total : ${total.toFixed(2)} €`);
  doc.moveDown();

  items.forEach((e) => {
    const d = e.date ? new Date(e.date).toLocaleDateString("fr-FR") : "";
    doc
      .fontSize(10)
      .text(`${d} — ${e.label} (${e.category})`, { continued: true })
      .text(`${Number(e.amount).toFixed(2)} €`, { align: "right" });
  });

  doc.end();
});

// POST /api/expenses
expensesRouter.post("/", async (req, res) => {
  const { label, category, amount, tvaRate, date } = req.body;
  try {
    const exp = await prisma.expense.create({
      data: {
        label,
        category,
        amount,
        tvaRate,
        date: date ? new Date(date) : new Date(), // ← accepte date (YYYY-MM-DD) sinon aujourd'hui
      },
    });
    res.json(exp);
  } catch (e: any) {
    res.status(500).json({ error: "Failed to create expense", detail: e?.message });
  }
});

// PATCH /api/expenses/:id  (modifier)
expensesRouter.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const { label, category, amount, tvaRate, date } = req.body;
  try {
    const updated = await prisma.expense.update({
      where: { id },
      data: {
        ...(label !== undefined ? { label } : {}),
        ...(category !== undefined ? { category } : {}),
        ...(amount !== undefined ? { amount } : {}),
        ...(tvaRate !== undefined ? { tvaRate } : {}),
        ...(date !== undefined ? { date: new Date(date) } : {}),
      },
    });
    res.json(updated);
  } catch (e: any) {
    res.status(500).json({ error: "Failed to update expense", detail: e?.message });
  }
});

// DELETE /api/expenses/:id  (supprimer)
expensesRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.expense.delete({ where: { id } });
    res.status(204).end();
  } catch (e: any) {
    res.status(500).json({ error: "Failed to delete expense", detail: e?.message });
  }
});
