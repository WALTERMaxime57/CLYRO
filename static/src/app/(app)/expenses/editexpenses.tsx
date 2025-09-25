// static/src/app/(app)/expenses/editexpenses.tsx
"use client";

import { useMemo, useState } from "react";

type Expense = {
  id: string;
  label: string;
  category: string;
  amount: number;
  tvaRate?: number | null;
  date: string; // ISO
};

export default function EditExpenseModal({
  open,
  onClose,
  expense,
  apiBase = "/api/core",
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  expense: Expense;
  apiBase?: string;
  onSaved?: (updated: Expense) => void;
}) {
  const initial = useMemo(
    () => ({
      label: expense.label ?? "",
      category: expense.category ?? "",
      amount: String(expense.amount ?? 0),
      tvaRate: expense.tvaRate == null ? "" : String(expense.tvaRate),
      date: expense.date?.slice(0, 10) ?? new Date().toISOString().slice(0, 10),
    }),
    [expense]
  );

  const [f, setF] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit() {
    setSaving(true);
    setErr(null);
    try {
      const res = await fetch(`${apiBase}/expenses/${expense.id}`, {
        method: "PUT", // ✅ Core attend PUT
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: f.label.trim(),
          category: f.category.trim(),
          amount: Number(f.amount),
          tvaRate: f.tvaRate === "" ? null : Number(f.tvaRate),
          date: f.date,
        }),
      });
      if (!res.ok) {
        const t = await res.text().catch(() => "");
        throw new Error(t || `Update failed (${res.status})`);
      }
      const updated = (await res.json()) as Expense;
      onSaved?.(updated);
      onClose();
    } catch (e: any) {
      setErr(e?.message || "Erreur lors de l’enregistrement.");
    } finally {
      setSaving(false);
    }
  }

  if (!open) return null;

  return (
    <Modal open={open} onClose={onClose} title="Modifier la dépense">
      <div className="space-y-3">
        <Field label="Libellé">
          <input
            className="w-full rounded-lg border px-3 py-2"
            value={f.label}
            onChange={(e) => setF((s) => ({ ...s, label: e.target.value }))}
          />
        </Field>

        <Field label="Catégorie">
          <input
            className="w-full rounded-lg border px-3 py-2"
            value={f.category}
            onChange={(e) => setF((s) => ({ ...s, category: e.target.value }))}
          />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Montant (€)">
            <input
              type="number"
              step="0.01"
              className="w-full rounded-lg border px-3 py-2"
              value={f.amount}
              onChange={(e) => setF((s) => ({ ...s, amount: e.target.value }))}
            />
          </Field>
          <Field label="TVA (%)">
            <input
              type="number"
              step="0.01"
              className="w-full rounded-lg border px-3 py-2"
              value={f.tvaRate}
              onChange={(e) => setF((s) => ({ ...s, tvaRate: e.target.value }))}
              placeholder="ex: 20"
            />
          </Field>
        </div>

        <Field label="Date">
          <input
            type="date"
            className="w-full rounded-lg border px-3 py-2"
            value={f.date}
            onChange={(e) => setF((s) => ({ ...s, date: e.target.value }))}
          />
        </Field>

        {err && <div className="text-sm text-red-600">{err}</div>}

        <div className="flex justify-end gap-2 pt-2">
          <button className="rounded-lg border px-3 py-2" onClick={onClose} disabled={saving}>
            Annuler
          </button>
          <button
            className="rounded-lg bg-blue-600 text-white px-4 py-2 disabled:opacity-60"
            onClick={submit}
            disabled={saving}
          >
            {saving ? "Enregistrement..." : "Enregistrer"}
          </button>
        </div>
      </div>
    </Modal>
  );
}

/** Petit wrapper pour le layout */
function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-xs text-gray-600 mb-1">{label}</div>
      {children}
    </label>
  );
}

/** Modal light : on suppose que tu as déjà un composant global <Modal/> avec cette API.
 *  Si ce n'est pas le cas, remplace par ton composant actuel. */
function Modal({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40">
      <div className={`w-full max-w-lg rounded-xl bg-white p-4 ${className || ""}`}>
        <div className="flex items-center justify-between border-b pb-3">
          <div className="font-semibold">{title ?? "Modal"}</div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            ✕
          </button>
        </div>
        <div className="pt-3">{children}</div>
      </div>
    </div>
  );
}
