"use client";

import { useState } from "react";
import Modal from "../../../components/modal";
import InputFloat from "../../../components/ui/inputfloat";

export default function EditExpenseModal({
  expense,
  apiBase,
  onClose,
  onSaved,
}: {
  expense: {
    id: string;
    label: string;
    category: string;
    amount: number;
    tvaRate?: number | null;
    date?: string;
  };
  apiBase: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState({
    label: expense.label,
    category: expense.category,
    amount: String(expense.amount),
    tvaRate: expense.tvaRate == null ? "" : String(expense.tvaRate),
    date: expense.date ? expense.date.slice(0, 10) : new Date().toISOString().slice(0, 10),
  });
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);

  function validate() {
    const e: typeof errors = {};
    if (!f.label.trim()) e.label = "Libellé requis";
    if (!f.category.trim()) e.category = "Catégorie requise";
    const amt = Number(f.amount);
    if (!(amt > 0)) e.amount = "Montant invalide";
    if (!f.date) e.date = "Date requise";
    const tva = f.tvaRate === "" ? null : Number(f.tvaRate);
    if (tva != null && (tva < 0 || tva > 100)) e.tvaRate = "TVA entre 0 et 100";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch(`${apiBase}/expenses/${expense.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: f.label.trim(),
          category: f.category.trim(),
          amount: Number(f.amount),
          tvaRate: f.tvaRate === "" ? null : Number(f.tvaRate),
          date: f.date,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      onSaved();
    } catch (err: any) {
      setApiError(err.message ?? "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Modifier la dépense">
      {apiError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {apiError}
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <InputFloat label="Libellé" value={f.label} onChange={(e) => setF({ ...f, label: e.target.value })} error={errors.label} />
        <InputFloat label="Catégorie" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} error={errors.category} />
        <div className="grid grid-cols-2 gap-4">
          <InputFloat label="Montant (€)" type="number" inputMode="decimal" value={f.amount} onChange={(e) => setF({ ...f, amount: e.target.value })} error={errors.amount} />
          <InputFloat label="TVA (%) — optionnel" type="number" inputMode="decimal" value={f.tvaRate} onChange={(e) => setF({ ...f, tvaRate: e.target.value })} error={errors.tvaRate} />
        </div>
        <InputFloat label="Date" type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} error={errors.date} />

        <div className="flex items-center justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-50">Annuler</button>
          <button disabled={loading} className="rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50">
            {loading ? "Enregistrement…" : "Enregistrer"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
