// core/src/auth-simple.ts
import { prisma } from "./prisma"
import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { parse as parseCookie, serialize as serializeCookie } from "cookie";

const JWT_SECRET = process.env.BETTER_AUTH_SECRET || "dev-secret-change-me";
const COOKIE_NAME = "session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 jours

function setSessionCookie(res: Response, payload: object) {
  const token = jwt.sign(payload, JWT_SECRET, { expiresIn: COOKIE_MAX_AGE });
  const cookie = serializeCookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: false,            // mets true en prod derrière HTTPS
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
  res.setHeader("Set-Cookie", cookie);
}

export async function signUpEmail(req: Request, res: Response) {
  try {
    const { email, password, name } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ code: "MISSING_FIELDS", message: "Email et mot de passe requis." });
    }
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ code: "USER_EXISTS", message: "Utilisateur déjà existant." });
    }

    // crée l’utilisateur
    const user = await prisma.user.create({
      data: {
        email,
        name: name || email.split("@")[0],
        currency: "EUR",
        country: "FR",
        profileCompleted: false,
      },
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
    });

    // crée un "account" (provider conceptuel)
    const account = await prisma.account.create({
      data: {
        userId: user.id,
        provider: "credential",
        providerId: "credential",
      },
      select: { id: true },
    });

    // stocke le hash dans Credential
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(String(password), salt);
    await prisma.credential.create({
      data: {
        userId: user.id,
        accountId: account.id,
        providerId: "credential",
        password: hash,
      },
    });

    // set cookie session
    setSessionCookie(res, { sub: user.id });

    return res.status(201).json({ ok: true, user });
  } catch (e: any) {
    console.error("[auth-simple] signUpEmail error:", e);
    return res.status(500).json({ code: "FAILED_TO_CREATE_USER", message: "Création impossible." });
    }
}

export async function signInEmail(req: Request, res: Response) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ code: "MISSING_FIELDS", message: "Email et mot de passe requis." });
    }
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ code: "INVALID_EMAIL_OR_PASSWORD", message: "Identifiants invalides." });

    // retrouve le Credential
    const account = await prisma.account.findFirst({
      where: { userId: user.id, provider: "credential", providerId: "credential" },
      select: { id: true },
    });
    if (!account) return res.status(401).json({ code: "INVALID_EMAIL_OR_PASSWORD", message: "Identifiants invalides." });

    const cred = await prisma.credential.findUnique({
      where: { providerId_accountId: { providerId: "credential", accountId: account.id } },
      select: { password: true },
    });
    if (!cred) return res.status(401).json({ code: "INVALID_EMAIL_OR_PASSWORD", message: "Identifiants invalides." });

    const ok = await bcrypt.compare(String(password), cred.password);
    if (!ok) return res.status(401).json({ code: "INVALID_EMAIL_OR_PASSWORD", message: "Identifiants invalides." });

    setSessionCookie(res, { sub: user.id });

    return res.json({ ok: true, user: { id: user.id, email: user.email, name: user.name } });
  } catch (e: any) {
    console.error("[auth-simple] signInEmail error:", e);
    return res.status(500).json({ code: "FAILED_TO_SIGN_IN", message: "Connexion impossible." });
  }
}

export async function getSession(req: Request, res: Response) {
  try {
    const cookies = req.headers.cookie ? parseCookie(req.headers.cookie) : {};
    const token = cookies[COOKIE_NAME];
    if (!token) return res.status(200).json(null);

    let payload: any;
    try {
      payload = jwt.verify(token, JWT_SECRET);
    } catch {
      return res.status(200).json(null);
    }
    const userId = payload?.sub as string | undefined;
    if (!userId) return res.status(200).json(null);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, email: true, name: true, createdAt: true, updatedAt: true },
    });
    if (!user) return res.status(200).json(null);

    return res.json({ user });
  } catch (e: any) {
    console.error("[auth-simple] getSession error:", e);
    return res.status(500).json(null);
  }
}

export async function checkEmail(req: Request, res: Response) {
  try {
    const email = String((req.query as any)?.email || "").trim().toLowerCase();
    if (!email) return res.status(400).json({ ok: false, exists: false, error: "EMAIL_REQUIRED" });

    const existing = await prisma.user.findUnique({ where: { email } });
    res.json({ ok: true, exists: !!existing });
  } catch (e: any) {
    res.status(500).json({ ok: false, exists: false });
  }
}