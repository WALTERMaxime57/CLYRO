// static/src/components/expenses/CreateExpenseButton.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// Styles utilitaires réutilisables
const cls = {
  btnPrimary:
    "inline-flex items-center justify-center rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-60",
  btnSecondary:
    "inline-flex items-center justify-center rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60",
  input:
    "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500",
  label: "text-xs text-gray-600",
};

export default function CreateExpenseButton({
  label = "+ Nouvelle dépense",
  className = "",
}: {
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${cls.btnPrimary} ${className}`}
      >
        {label}
      </button>
      <CreateExpenseModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function CreateExpenseModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const firstInputRef = useRef<HTMLInputElement | null>(null);

  const [form, setForm] = useState({
    label: "",
    category: "Général",
    amount: "0",
    tvaRate: "",
    date: new Date().toISOString().slice(0, 10), // YYYY-MM-DD
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Autofocus propre
  useEffect(() => {
    if (open) {
      setTimeout(() => firstInputRef.current?.focus(), 0);
    } else {
      // reset du formulaire à la fermeture
      setForm({
        label: "",
        category: "Général",
        amount: "0",
        tvaRate: "",
        date: new Date().toISOString().slice(0, 10),
      });
      setError(null);
      setSubmitting(false);
    }
  }, [open]);

  // Validation minimale
  const amountNum = Number(form.amount);
  const tvaNum = form.tvaRate === "" ? null : Number(form.tvaRate);
  const isValid =
    form.label.trim().length > 0 &&
    !Number.isNaN(amountNum) &&
    amountNum >= 0 &&
    (tvaNum === null || (!Number.isNaN(tvaNum) && tvaNum >= 0));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!isValid || submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        label: form.label.trim(),
        category: form.category,
        amount: amountNum,
        tvaRate: tvaNum, // null accepté par le Core
        date: form.date, // le Core fait new Date(date)
      };

      const r = await fetch("/api/core/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!r.ok) {
        // Essaye d’extraire un message clair
        let msg = `Création dépense impossible (${r.status})`;
        try {
          const j = await r.json();
          msg = j?.error || j?.message || msg;
        } catch {
          const t = await r.text().catch(() => "");
          msg = t || msg;
        }
        throw new Error(msg);
      }

      // succès → ferme + refresh
      onClose();
      router.refresh();
    } catch (e: any) {
      setError(e?.message || "Erreur inconnue.");
    } finally {
      setSubmitting(false);
    }
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "Escape") onClose();
  }

  if (!open) return null;

  return (
    <Modal title="Ajouter une dépense" onClose={onClose} onKeyDown={onKeyDown}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Libellé">
            <input
              ref={firstInputRef}
              className={cls.input}
              value={form.label}
              onChange={(e) =>
                setForm((f) => ({ ...f, label: e.target.value }))
              }
              placeholder="Ex. Abonnement logiciel"
              required
            />
          </Field>

          <Field label="Catégorie">
            <select
              className={cls.input}
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({ ...f, category: e.target.value }))
              }
            >
              <option>Général</option>
              <option>Fournitures</option>
              <option>Transport</option>
              <option>Logiciels</option>
              <option>Marketing</option>
              <option>Repas d’affaires</option>
              <option>Logement</option>
              <option>Frais bancaires</option>
            </select>
          </Field>

          <Field label="Montant (€)">
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              className={cls.input}
              value={form.amount}
              onChange={(e) =>
                setForm((f) => ({ ...f, amount: e.target.value }))
              }
              required
            />
          </Field>

          <Field label="TVA (%)">
            <input
              type="number"
              inputMode="decimal"
              step="0.01"
              min="0"
              className={cls.input}
              value={form.tvaRate}
              onChange={(e) =>
                setForm((f) => ({ ...f, tvaRate: e.target.value }))
              }
              placeholder="ex : 20 (laisser vide si non applicable)"
            />
          </Field>

          <Field label="Date">
            <input
              type="date"
              className={cls.input}
              value={form.date}
              onChange={(e) =>
                setForm((f) => ({ ...f, date: e.target.value }))
              }
            />
          </Field>
        </div>

        {error && (
          <div className="text-sm text-red-600" role="alert">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className={cls.btnSecondary}
            disabled={submitting}
          >
            Annuler
          </button>
          <button
            type="submit"
            className={cls.btnPrimary}
            disabled={!isValid || submitting}
            aria-busy={submitting}
          >
            {submitting ? "Ajout…" : "Ajouter"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="grid gap-1 text-sm">
      <span className={cls.label}>{label}</span>
      {children}
    </label>
  );
}

/** Modal minimaliste. Si tu as déjà un <Modal/> global, tu peux
 * remplacer par ton composant à API équivalente { title, onClose, children }.
 */
function Modal({
  title,
  children,
  onClose,
  onKeyDown,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40"
      onKeyDown={onKeyDown}
    >
      <div className="w-full max-w-lg rounded-xl bg-white p-4 shadow-xl">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="font-semibold">{title}</div>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>
        <div className="pt-3">{children}</div>
      </div>
    </div>
  );
}
