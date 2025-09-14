// core/src/server.ts
import "dotenv/config";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { signUpEmail, signInEmail, getSession } from "./auth-simple";

const app = express();

app.set("trust proxy", 1);

const ORIGINS = ["http://localhost:3000", "http://127.0.0.1:3000"];
app.use(cors({
  origin: (origin, cb) => {
    if (!origin || ORIGINS.includes(origin)) return cb(null, true);
    return cb(new Error(`Origin non autorisé: ${origin}`));
  },
  credentials: true,
}));
app.use(cookieParser());
app.use(express.json());

// --- Auth minimaliste ---
app.get("/auth/get-session", getSession);
app.post("/auth/sign-up/email", signUpEmail);
app.post("/auth/sign-in/email", signInEmail);
// -------------------------

app.get("/healthz", (_req, res) => res.json({ ok: true }));

app.post("/auth/sign-out", (_req, res) => {
  res.setHeader(
    "Set-Cookie",
    "session=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax"
  );
  res.json({ ok: true });
});

const PORT = Number(process.env.CORE_PORT || 4000);
app.listen(PORT, () => {
  console.log(`Core listening on http://localhost:${PORT}`);
});