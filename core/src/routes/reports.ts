//core/src/routes/reports.ts
import { Router } from "express";
import PDFDocument from "pdfkit";
import { prisma } from "../prisma";

export const reportsRouter = Router();

reportsRouter.get("/monthly/pdf", async (req, res) => {
  const month = (req.query.month as string) || (()=> {
    const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
  })();
  const [y,m] = month.split("-").map(Number);
  if(!y||!m) return res.status(400).json({error:"month=YYYY-MM required"});

  const start = new Date(y, m-1, 1);
  const end = new Date(y, m, 0, 23,59,59);

  const [invoices, expenses] = await Promise.all([
    prisma.invoice.findMany({ where: { issuedAt: { gte: start, lte: end } }, orderBy: { issuedAt: "asc" } }),
    prisma.expense.findMany({ where: { date: { gte: start, lte: end } }, orderBy: { date: "asc" } }),
  ]);

  const ca = invoices.reduce((s,i)=>s+Number(i.amountTTC||0),0);
  const dep = expenses.reduce((s,e)=>s+Number(e.amount||0),0);
  const resul = ca - dep;

  res.setHeader("Content-Type","application/pdf");
  res.setHeader("Content-Disposition",`inline; filename="rapport-${month}.pdf"`);

  const doc = new PDFDocument({ size: "A4", margin: 48 });
  doc.pipe(res);

  doc.fontSize(18).text(`Rapport mensuel — ${month}`, {align:"left"});
  doc.moveDown(0.5);
  doc.fontSize(11).fillColor("#555").text(`Chiffre d’affaires: ${ca.toFixed(2)} €`);
  doc.text(`Dépenses: ${dep.toFixed(2)} €`);
  doc.text(`Résultat: ${resul.toFixed(2)} €`, { underline: true });
  doc.moveDown();

  doc.fillColor("#000").fontSize(14).text("Factures", { underline: true });
  doc.moveDown(0.5);
  invoices.forEach(i=>{
    const d = i.issuedAt ? new Date(i.issuedAt).toLocaleDateString("fr-FR") : "";
    doc.fontSize(10).text(`${d}  #${i.number}  ${i.client}`, { continued: true })
      .text(`${Number(i.amountTTC).toFixed(2)} €`, { align:"right" });
  });

  doc.moveDown();
  doc.fontSize(14).text("Dépenses", { underline: true });
  doc.moveDown(0.5);
  expenses.forEach(e=>{
    const d = e.date ? new Date(e.date).toLocaleDateString("fr-FR") : "";
    doc.fontSize(10).text(`${d}  ${e.label} (${e.category})`, { continued: true })
      .text(`${Number(e.amount).toFixed(2)} €`, { align:"right" });
  });

  doc.end();
});
