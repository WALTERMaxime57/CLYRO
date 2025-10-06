import { Router } from "express";
import { prisma } from "../prisma";
import PDFDocument from "pdfkit";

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

router.get("/", async (req, res) => {
  try {
    const userId = getUserId(req);
    const { status, q, from, to, page = "1", limit = "20" } = req.query as any;
    const p = Math.max(1, parseInt(String(page), 10));
    const l = Math.min(100, Math.max(1, parseInt(String(limit), 10)));
    const skip = (p - 1) * l;

    const where: any = { userId };
    if (status) where.status = status;
    if (q) where.OR = [{ number: { contains: q, mode: "insensitive" } }, { client: { contains: q, mode: "insensitive" } }];
    const gte = date(from), lte = date(to);
    if (gte || lte) where.issuedAt = { ...(gte ? { gte } : {}), ...(lte ? { lte } : {}) };

    const [total, items] = await Promise.all([
      prisma.invoice.count({ where }),
      prisma.invoice.findMany({ where, orderBy: { issuedAt: "desc" }, skip, take: l }),
    ]);
    res.json({ items, total, page: p, limit: l, userId });
  } catch (e: any) {
    res.status(e?.status ?? 400).json({ error: e?.message ?? "LIST_FAILED" });
  }
});

router.post("/", async (req, res) => {
  console.log("CT=", req.headers["content-type"], "RAW=", (req as any).__raw, "BODY=", req.body);
  try {
    const userId = getUserId(req);
    const { number, client, amountHT, tvaRate, issuedAt, status } = req.body ?? {};
    const ht = num(amountHT, 0), tva = num(tvaRate, 0);
    const amountTTC = Math.round(ht * (1 + tva / 100) * 100) / 100;

    const created = await prisma.invoice.create({
      data: {
        number, client, amountHT: ht, tvaRate: tva, amountTTC,
        status: status ?? "PENDING",
        issuedAt: issuedAt ? new Date(issuedAt) : new Date(),
        userId,
      },
    });
    res.status(201).json({ ok: true, invoice: created, userId });
  } catch (e: any) {
    res.status(e?.status ?? 400).json({ error: e?.message ?? "CREATE_FAILED" });
  }
});

// … (PUT/PATCH/DELETE/PDF mêmes pattern: vérifier userId puis agir)
export default router;