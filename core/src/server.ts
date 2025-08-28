
import express from "express";
import cors from "cors";
import invoicesRouter from "./routes/invoices";
import expensesRouter from "./routes/expenses";

const app = express();
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api/invoices", invoicesRouter);
app.use("/api/expenses", expensesRouter);

const PORT = Number(process.env.PORT || 4000);
app.listen(PORT, "0.0.0.0", () => {
  console.log(`✅ Core API on http://127.0.0.1:${PORT}`);
});
