// core/src/server.ts
import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";

import { signUpEmail, signInEmail, getSession, checkEmail } from "./auth-simple";

// ⬇️ new: routes métier
import expensesRouter from "./routes/expenses";
import invoicesRouter from "./routes/invoices";
import { reportsRouter } from "./routes/reports";
import userRouter from "./routes/user";

const app = express();

app.set("trust proxy", 1);

const ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"];
app.use(cors({
  origin: (origin, cb) => (!origin || ORIGINS.includes(origin)) ? cb(null, true) : cb(new Error(`Origin non autorisé: ${origin}`)),
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());

// ⬇️ new: servir les reçus si tu veux un lien direct /uploads/...
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

// --- Auth minimaliste ---
app.get("/auth/check-email", checkEmail);
app.get("/auth/get-session", getSession);
app.post("/auth/sign-up/email", signUpEmail);
app.post("/auth/sign-in/email", signInEmail);
app.post("/auth/sign-out", (_req, res) => {
  res.setHeader("Set-Cookie", "session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax");
  res.json({ ok: true });
});

// --- Santé ---
app.get("/healthz", (_req, res) => res.json({ ok: true }));

// ⬇️ new: routes métier montées à la racine (ton front appelle /api/core/<ici>)
app.use("/expenses", expensesRouter);
app.use("/invoices", invoicesRouter);
app.use("/reports", reportsRouter);
app.use("/user", userRouter);

const PORT = Number(process.env.CORE_PORT || 4000);
app.listen(PORT, () => {
  console.log(`Core listening on http://localhost:${PORT}`);
});
