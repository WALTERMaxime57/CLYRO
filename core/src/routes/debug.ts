import { Router } from "express";
import { prisma } from "../prisma";

const router = Router();

// Récupère l'userId “vu” par le Core, et le user correspondant
router.get("/whoami", async (req, res) => {
  const userId = (req as any).userId ?? null;
  if (!userId) return res.json({ userId: null, user: null });
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, name: true } });
  res.json({ userId, user });
});

// Retourne les userIds distincts utilisés dans invoices/expenses + emails
router.get("/uids", async (_req, res) => {
  const invUserIds = await prisma.invoice.findMany({
    distinct: ["userId"],
    select: { userId: true },
  });
  const expUserIds = await prisma.expense.findMany({
    distinct: ["userId"],
    select: { userId: true },
  });

  const uids = Array.from(new Set([...invUserIds, ...expUserIds].map(x => x.userId))).filter(Boolean) as string[];
  const users = await prisma.user.findMany({
    where: { id: { in: uids } },
    select: { id: true, email: true, name: true, createdAt: true },
  });

  res.json({ distinctUserIds: uids, users });
});

export default router;
