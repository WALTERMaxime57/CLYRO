import { Router, type Request, type Response } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../prisma";

const router = Router();

// --- Helper pour récupérer l'userId depuis l'en-tête ---
function requireUserId(req: Request): string {
  const userId = req.headers["x-user-id"];
  if (!userId || typeof userId !== "string") {
    const err: any = new Error("MISSING_USER_ID");
    err.status = 401;
    throw err;
  }
  return userId;
}

/**
 * POST /api/user/profile
 * Met à jour le profil utilisateur (nom, société, siret, devise, pays) et marque profileCompleted=true.
 */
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

    // Construire dynamiquement le payload "data" pour n'envoyer que les champs fournis
    const data: Record<string, any> = { profileCompleted: true };
    if (typeof name === "string") data.name = name;
    if (typeof company === "string") data.company = company;
    if (typeof siret === "string") data.siret = siret;
    if (typeof currency === "string") data.currency = currency;
    if (typeof country === "string") data.country = country;

    const user = await prisma.user.update({
      where: { id: userId },
      data,
      include: { password: { select: { id: true } } }, // pour renvoyer passwordSet
    });

    const { password, ...safeUser } = user;
    const passwordSet = !!password;

    res.json({ ok: true, user: { ...safeUser, passwordSet } });
  } catch (e: any) {
    res.status(e?.status ?? 400).json({ error: e?.message ?? "PROFILE_FAILED" });
  }
});

/**
 * POST /api/user/password
 * Crée ou met à jour le mot de passe (via le modèle Password).
 * Body: { password: string }
 */
router.post("/password", async (req: Request, res: Response) => {
  try {
    const userId = requireUserId(req);
    const { password } = (req.body ?? {}) as { password?: string };

    if (!password || password.length < 8) {
      return res.status(400).json({ error: "PASSWORD_TOO_SHORT" });
    }

    const hash = await bcrypt.hash(password, 10);

    // Upsert sur la table Password (1–1 avec User)
    await prisma.password.upsert({
      where: { userId },
      update: { hash },
      create: { userId, hash },
    });

    // Retourner un état minimal + flag passwordSet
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