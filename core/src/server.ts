import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";

import { signUpEmail, signInEmail, getSession, checkEmail } from "./auth-simple";
import invoicesRouter from "./routes/invoices";
import expensesRouter from "./routes/expenses";
import userRouter from "./routes/user";
import { reportsRouter } from "./routes/reports";
import debugRouter from "./routes/debug"; // si tu l'as gardé
import { sessionUser } from "./middleware/sessionUser";

const app = express();
app.set("trust proxy", 1);

const ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"];
app.use(cors({
  origin: (origin, cb) => (!origin || ORIGINS.includes(origin)) ? cb(null, true) : cb(new Error(`Origin non autorisé: ${origin}`)),
  credentials: true,
}));

// IMPORTANT: ne place AUCUN body-parser custom avant express.json()
app.use(cookieParser());
app.use(express.json({
  type: ["application/json", "application/*+json"],
  verify: (req: any, _res, buf) => {
    try { req.__raw = buf?.toString?.("utf8") ?? ""; } catch { req.__raw = ""; }
  },
}));
app.use(sessionUser);

// Auth endpoints
app.get("/auth/get-session", getSession);
app.get("/auth/check-email", checkEmail);
app.post("/auth/sign-up/email", signUpEmail);
app.post("/auth/sign-in/email", signInEmail);
app.post("/auth/sign-out", (_req, res) => {
  res.setHeader("Set-Cookie", "session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax");
  res.json({ ok: true });
});

// Static uploads
app.use("/uploads", express.static(path.join(process.cwd(), "uploads"), { fallthrough: true }));

// Health
app.get("/healthz", (_req, res) => res.json({ ok: true }));

// Guard
function requireAuth(req: express.Request, res: express.Response, next: express.NextFunction) {
  const userId = (req as any).userId as string | undefined;
  if (!userId) return res.status(401).json({ error: "NO_SESSION", message: "Veuillez vous reconnecter." });
  next();
}

// Routes privées
app.use("/invoices", requireAuth, invoicesRouter);
app.use("/expenses", requireAuth, expensesRouter);
app.use("/user", requireAuth, userRouter);
app.use("/reports", requireAuth, reportsRouter);

// Debug (optionnel)
app.use("/debug", debugRouter);

const PORT = Number(process.env.CORE_PORT || 4000);
app.listen(PORT, () => console.log(`Core listening on http://localhost:${PORT}`));