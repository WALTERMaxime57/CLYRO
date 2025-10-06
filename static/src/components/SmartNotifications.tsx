"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "./ToastProvider";

type Invoice = {
  id: string; number: string; client: string;
  amountTTC: string | number; status: "DRAFT"|"PENDING"|"PAID"|"OVERDUE"|"CANCELED";
  issuedAt: string;
};
type Expense = { id: string; label: string; category: string; amount: string | number; date: string };

type Note = {
  id: string;
  kind: "alert" | "tip" | "celebration";
  title: string;
  body?: string;
  cta?: { label: string; action: "go-invoices" | "go-expenses" };
};

export default function SmartNotifications({
  invoices, expenses, onFix,
}: {
  invoices: Invoice[];
  expenses: Expense[];
  onFix?: (action: "go-invoices" | "go-expenses") => void;
}) {
  const [dismissed, setDismissed] = useState<Record<string, true>>({});

  const notes = useMemo<Note[]>(() => {
    const out: Note[] = [];
    const now = new Date();

    const overdue = invoices.filter(i => i.status === "OVERDUE");
    if (overdue.length > 0) {
      const total = overdue.reduce((s, i) => s + toNum(i.amountTTC), 0);
      out.push({
        id: "overdue",
        kind: "alert",
        title: `🔴 ${overdue.length} facture(s) en retard`,
        body: `Total à relancer : ${formatEUR(total)}. Pense à envoyer une relance.`,
        cta: { label: "Voir les factures", action: "go-invoices" },
      });
    }

    const pending = invoices.filter(i => i.status === "PENDING");
    if (pending.length >= 5) {
      const total = pending.reduce((s, i) => s + toNum(i.amountTTC), 0);
      out.push({
        id: "pending-many",
        kind: "tip",
        title: `🟡 Beaucoup de factures en attente (${pending.length})`,
        body: `Tu as ${formatEUR(total)} non encaissés. Astuce : regroupe tes relances le mardi 10h.`,
        cta: { label: "Ouvrir les factures", action: "go-invoices" },
      });
    }

    const thisMonthExp = expenses.filter(e => isSameMonth(new Date(e.date), now));
    const thisMonthSum = thisMonthExp.reduce((s, e) => s + toNum(e.amount), 0);
    if (thisMonthSum > 0 && thisMonthExp.length >= 8) {
      out.push({
        id: "spending-tips",
        kind: "tip",
        title: "💡 Optimise tes dépenses",
        body: "On voit pas mal de petites dépenses ce mois-ci. Essaie d'anticiper les achats récurrents pour gagner des remises.",
        cta: { label: "Voir dépenses", action: "go-expenses" },
      });
    }

    const paidThisMonth = invoices
      .filter(i => i.status === "PAID" && isSameMonth(new Date(i.issuedAt), now))
      .reduce((s, i) => s + toNum(i.amountTTC), 0);
    if (paidThisMonth > 0) {
      out.push({
        id: "celebrate",
        kind: "celebration",
        title: `🎉 Bravo ! ${formatEUR(paidThisMonth)} encaissés ce mois-ci`,
        body: "Continue sur ta lancée — veux-tu activer les objectifs mensuels ?",
      });
    }

    return out;
  }, [invoices, expenses]);

  // petit toast “vivant” au chargement s’il y a une alerte majeure
  useEffect(() => {
    const overdue = notes.find(n => n.id === "overdue");
    if (overdue && !dismissed["toast-overdue"]) {
      setDismissed(d => ({ ...d, "toast-overdue": true }));
      toast.warning(`${overdue.title} — ${overdue.body ?? ""}`);
    }
  }, [notes, dismissed]);

  const visible = notes.filter(n => !dismissed[n.id]);
  if (visible.length === 0) return null;

  return (
    <div className="rounded-2xl border bg-white p-3 shadow-sm">
      <div className="flex items-center justify-between">
        <div className="text-sm font-medium text-gray-900">Notifications</div>
        <button
          className="text-xs text-gray-500 hover:text-gray-700"
          onClick={() => {
            const all: Record<string, true> = {};
            for (const n of notes) all[n.id] = true;
            setDismissed(all);
          }}
        >
          Tout masquer
        </button>
      </div>

      <div className="mt-3 grid gap-2">
        {visible.map(n => (
          <div
            key={n.id}
            className={`rounded-lg border px-3 py-2 text-sm ${
              n.kind === "alert" ? "border-rose-200 bg-rose-50/60"
                : n.kind === "celebration" ? "border-emerald-200 bg-emerald-50/60"
                : "border-blue-200 bg-blue-50/60"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="font-medium text-gray-900">{n.title}</div>
                {n.body && <div className="text-gray-700">{n.body}</div>}
                {n.cta && (
                  <button
                    className="mt-1 inline-flex items-center rounded-md border border-blue-200 bg-white px-2 py-1 text-xs text-blue-700 hover:bg-blue-50"
                    onClick={() => onFix?.(n.cta!.action)}
                  >
                    {n.cta.label}
                  </button>
                )}
              </div>
              <button
                className="text-gray-500 hover:text-gray-700"
                onClick={() => setDismissed(d => ({ ...d, [n.id]: true }))}
                title="Masquer"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* utils */
function toNum(v: string | number | null | undefined) {
  const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : 0;
  return Number.isFinite(n) ? n : 0;
}
function formatEUR(n: number) {
  try { return new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n); }
  catch { return `${n.toFixed(2)} €`; }
}
function isSameMonth(d: Date, ref: Date) {
  return d.getUTCFullYear() === ref.getUTCFullYear() && d.getUTCMonth() === ref.getUTCMonth();
}