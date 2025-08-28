import { Router } from "express";
import { prisma } from "../prisma";
import PDFDocument from "pdfkit";


export const invoicesRouter = Router();

// GET /api/invoices
invoicesRouter.get("/", async (_req, res) => {
  const items = await prisma.invoice.findMany({ orderBy: { issuedAt: "desc" }, take: 50 });
  res.json(items);
});

// POST /api/invoices
invoicesRouter.post("/", async (req, res) => {
  const { number, client, amountHT, tvaRate } = req.body || {};
  if (!number || !client || amountHT == null || tvaRate == null) {
    return res.status(400).json({ error: "Missing fields" });
  }
  const amountTTC = Math.round((Number(amountHT) * (1 + Number(tvaRate) / 100)) * 100) / 100;

  // user démo (en attendant auth)
  const user = await prisma.user.upsert({
    where: { email: "demo@clyro.local" },
    update: {},
    create: { email: "demo@clyro.local" },
  });

  const inv = await prisma.invoice.create({
    data: { number, client, amountHT, tvaRate, amountTTC, userId: user.id },
  });
  res.status(201).json(inv);
});


// PATCH /api/invoices/:id/status
invoicesRouter.patch("/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body as { status?: "DRAFT"|"PENDING"|"PAID"|"OVERDUE" };
  if (!status) return res.status(400).json({ error: "Missing status" });
  try {
    const updated = await prisma.invoice.update({ where: { id }, data: { status } });
    res.json(updated);
  } catch (e:any) {
    res.status(500).json({ error: "Failed to update status", detail: e?.message });
  }
});

// DELETE /api/invoices/:id
invoicesRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.invoice.delete({ where: { id } });
    res.status(204).end();
  } catch (e:any) {
    res.status(500).json({ error: "Failed to delete", detail: e?.message });
  }
});

// GET /api/invoices/:id/pdf
invoicesRouter.get("/:id/pdf", async (req, res) => {
  const { id } = req.params;
  const inv = await prisma.invoice.findUnique({ where: { id }, include: { user: true } });
  if (!inv) return res.status(404).json({ error: "Invoice not found" });

  const doc = new PDFDocument({ size: "A4", margin: 48 });
  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", `inline; filename="facture-${inv.number}.pdf"`);
  doc.pipe(res);

  // Header
  doc.fontSize(18).text("FACTURE", { align: "right" });
  doc.moveDown(0.5);
  doc.fontSize(10).text(`N° ${inv.number}`, { align: "right" });
  doc.text(`Date: ${new Date(inv.issuedAt).toLocaleDateString("fr-FR")}`, { align: "right" });
  doc.moveDown();

  // Émetteur (user démo)
  doc.fontSize(12).text("Clyro — Démo", { continued: true }).fontSize(10).text("  •  SIRET 000 000 000");
  doc.text("Adresse : 1 rue de la Paix, 75000 Paris");
  doc.moveDown();

  // Client
  doc.fontSize(12).text("Client :", { underline: true });
  doc.fontSize(11).text(inv.client);
  doc.moveDown();

  // Tableau
  doc.fontSize(12).text("Détail", { underline: true });
  doc.moveDown(0.5);
  doc.fontSize(11).text(`Prestation`, { continued: true }).text(` ${inv.number}`, { align: "right" });
  doc.moveDown();

  // Totaux
  doc.fontSize(11).text(`Montant HT : ${inv.amountHT.toFixed(2)} €`);
  doc.text(`TVA (${inv.tvaRate}%): ${(Number(inv.amountHT)*(Number(inv.tvaRate)/100)).toFixed(2)} €`);
  doc.text(`Montant TTC : ${inv.amountTTC.toFixed(2)} €`, { underline: true });
  doc.moveDown(2);

  doc.fontSize(9).fillColor("#666").text("Conditions de paiement : 30 jours • Pénalités de retard applicables selon CGV");
  doc.end();
});

// POST /api/invoices
invoicesRouter.post("/", async (req, res) => {
  const { number, client, amountHT, tvaRate, issuedAt } = req.body;
  try {
    const ht = Number(amountHT);
    const tva = Number(tvaRate);
    const ttc = Math.round(ht * (1 + tva / 100) * 100) / 100;
    const inv = await prisma.invoice.create({
      data: {
        number,
        client,
        amountHT: ht,
        tvaRate: tva,
        amountTTC: ttc,
        status: "PENDING",
        issuedAt: issuedAt ? new Date(issuedAt) : new Date(), // ← accepte date
      },
    });
    res.json(inv);
  } catch (e: any) {
    res.status(500).json({ error: "Failed to create invoice", detail: e?.message });
  }
});

// PATCH /api/invoices/:id  (optionnel mais utile)
invoicesRouter.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const { number, client, amountHT, tvaRate, status, issuedAt } = req.body;
  try {
    const data: any = {};
    if (number !== undefined) data.number = number;
    if (client !== undefined) data.client = client;
    if (amountHT !== undefined) data.amountHT = Number(amountHT);
    if (tvaRate !== undefined) data.tvaRate = Number(tvaRate);
    if (issuedAt !== undefined) data.issuedAt = new Date(issuedAt);
    if (data.amountHT != null && data.tvaRate != null) {
      data.amountTTC = Math.round(Number(data.amountHT) * (1 + Number(data.tvaRate) / 100) * 100) / 100;
    }
    if (status !== undefined) data.status = status;

    const updated = await prisma.invoice.update({ where: { id }, data });
    res.json(updated);
  } catch (e: any) {
    res.status(500).json({ error: "Failed to update invoice", detail: e?.message });
  }
});
// PATCH /api/invoices/:id (éditer)
invoicesRouter.patch("/:id", async (req, res) => {
  const { id } = req.params;
  const { number, client, amountHT, tvaRate, status, issuedAt } = req.body;
  try {
    const data: any = {};
    if (number !== undefined) data.number = String(number);
    if (client !== undefined) data.client = String(client);
    if (amountHT !== undefined) data.amountHT = Number(amountHT);
    if (tvaRate !== undefined) data.tvaRate = Number(tvaRate);
    if (issuedAt !== undefined) data.issuedAt = new Date(issuedAt);
    if (status !== undefined) data.status = status;

    // Recalc TTC si HT/TVA fournis
    if (data.amountHT != null && data.tvaRate != null) {
      data.amountTTC = Math.round(Number(data.amountHT) * (1 + Number(data.tvaRate) / 100) * 100) / 100;
    }

    const updated = await prisma.invoice.update({ where: { id }, data });
    res.json(updated);
  } catch (e: any) {
    res.status(500).json({ error: "Failed to update invoice", detail: e?.message });
  }
});

// DELETE /api/invoices/:id (supprimer)
invoicesRouter.delete("/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.invoice.delete({ where: { id } });
    res.status(204).end();
  } catch (e: any) {
    res.status(500).json({ error: "Failed to delete invoice", detail: e?.message });
  }
});
