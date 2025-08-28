// core/src/server.ts
import path from "path";
import fs from "fs";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";``
import { reportsRouter } from "./routes/reports";



// Charge .env (DATABASE_URL, PORT, etc.)
dotenv.config();

const app = express();

// ---- Config de base
app.disable("x-powered-by");
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));
app.use("/api/reports", reportsRouter);

// CORS (front Next.js en dev)
const ORIGIN = process.env.ALLOWED_ORIGIN || "http://localhost:3000";
app.use(
  cors({
    origin: ORIGIN,
    credentials: false,
  })
);
// preflight
//app.options("*", cors());

// ---- Fichiers statiques pour les justificatifs
// Dossier uploads : core/uploads (+ sous-dossiers)
const uploadsRoot = path.resolve(__dirname, "..", "uploads");
const receiptsDir = path.join(uploadsRoot, "receipts");
fs.mkdirSync(receiptsDir, { recursive: true });

// Expose /uploads/* publiquement
app.use("/uploads", express.static(uploadsRoot));

// ---- Healthcheck
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// ---- Routes API (imports RELATIFS)
import { invoicesRouter } from "./routes/invoices";
import { expensesRouter } from "./routes/expenses";

app.use("/api/invoices", invoicesRouter);
app.use("/api/expenses", expensesRouter);

// ---- 404 API
app.use("/api", (_req, res) => {
  res.status(404).json({ error: "Not Found" });
});

// ---- Gestion globale des erreurs
// (si un next(err) remonte depuis une route)

app.use(
  (
    err: any,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    // eslint-disable-next-line no-console
    console.error("[API ERROR]", err);
    const status = typeof err?.status === "number" ? err.status : 500;
    res.status(status).json({
      error: err?.message || "Internal Server Error",
      detail: process.env.NODE_ENV !== "production" ? String(err) : undefined,
    });
  }
);

// ---- Lancement du serveur
const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, () => {
  console.log(`core API on http://localhost:${PORT}`);
  console.log(`CORS origin: ${ORIGIN}`);
  console.log(`Uploads served at /uploads (disk: ${uploadsRoot})`);
});

export default app;
