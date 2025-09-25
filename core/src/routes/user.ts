// core/src/routes/user.ts
import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../prisma";

const router = Router();

function requireUserId(req: Request): string {
  const userId = req.headers["x-user-id"];
  if (!userId || typeof userId !== "string") {
    const err: any = new Error("MISSING_USER_ID");
    err.status = 401;
    throw err;
  }
  return userId;
}

// POST /api/user/profile
router.post("/profile", async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const { name, company, siret, currency, country } = (req.body ?? {}) as {
      name?: string;
      company?: string;
      siret?: string;
      currency?: string;
      country?: string;
    };

    const data: Record<string, any> = { profileCompleted: true };
    if (typeof name === "string") data.name = name;
    if (typeof company === "string") data.company = company;
    if (typeof siret === "string") data.siret = siret;
    if (typeof currency === "string") data.currency = currency;
    if (typeof country === "string") data.country = country;

    const user = await prisma.user.update({
      where: { id: userId },
      data,
      select: { id: true, email: true, name: true, company: true, siret: true, currency: true, country: true, profileCompleted: true }
    });

    // déduire passwordSet via credential
    const account = await prisma.account.findFirst({
      where: { userId, provider: "credential", providerId: "credential" },
      select: { id: true },
    });
    let passwordSet = false;
    if (account) {
      const cred = await prisma.credential.findUnique({
        where: { providerId_accountId: { providerId: "credential", accountId: account.id } },
        select: { id: true },
      });
      passwordSet = !!cred;
    }

    res.json({ ok: true, user: { ...user, passwordSet } });
  } catch (e: any) {
    res.status(e?.status ?? 400).json({ error: e?.message ?? "PROFILE_FAILED" });
  }
});

// POST /api/user/password  { password }
router.post("/password", async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const { password } = (req.body ?? {}) as { password?: string };
    if (!password || password.length < 8) {
      return res.status(400).json({ error: "PASSWORD_TOO_SHORT" });
    }

    // ensure account exists
    const account = await prisma.account.upsert({
      where: {
        // unique composite in your schema is [provider, providerId, userId]
        provider_providerId_userId: {
          provider: "credential",
          providerId: "credential",
          userId,
        },
      },
      update: {},
      create: {
        userId,
        provider: "credential",
        providerId: "credential",
      },
      select: { id: true },
    });

    const hash = await bcrypt.hash(password, 10);

    // upsert credential by (providerId, accountId)
    await prisma.credential.upsert({
      where: { providerId_accountId: { providerId: "credential", accountId: account.id } },
      update: { password: hash },
      create: { userId, accountId: account.id, providerId: "credential", password: hash },
    });

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true },
    });

    res.json({ ok: true, user, passwordSet: true });
  } catch (e: any) {
    res.status(e?.status ?? 400).json({ error: e?.message ?? "PASSWORD_FAILED" });
  }
});

export default router;
