"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "../../../components/modal";
import InputFloat from "../../../components/ui/inputfloat";

function apiBase() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
}

export default function NewExpenseModal() {
  const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState({
    label: "",
    category: "",
    amount: "",
    tvaRate: "",
    date: today,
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
      const res = await fetch(`${apiBase()}/expenses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          label: f.label.trim(),
          category: f.category.trim(),
          amount: Number(f.amount),
          tvaRate: f.tvaRate === "" ? null : Number(f.tvaRate),
          date: f.date, // ← envoyé
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      router.push("/expenses");
      router.refresh();
    } catch (err: any) {
      setApiError(err.message ?? "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Nouvelle dépense">
      {apiError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {apiError}
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <InputFloat
          label="Libellé"
          value={f.label}
          onChange={(e) => setF({ ...f, label: e.target.value })}
          error={errors.label}
        />
        <InputFloat
          label="Catégorie"
          value={f.category}
          onChange={(e) => setF({ ...f, category: e.target.value })}
          error={errors.category}
        />
        <div className="grid grid-cols-2 gap-4">
          <InputFloat
            label="Montant (€)"
            type="number"
            inputMode="decimal"
            value={f.amount}
            onChange={(e) => setF({ ...f, amount: e.target.value })}
            error={errors.amount}
          />
          <InputFloat
            label="TVA (%) — optionnel"
            type="number"
            inputMode="decimal"
            value={f.tvaRate}
            onChange={(e) => setF({ ...f, tvaRate: e.target.value })}
            error={errors.tvaRate}
          />
          <InputFloat
            label="Date"
            type="date"
            value={f.date}
            onChange={(e) => setF({ ...f, date: e.target.value })}
            error={errors.date}
        />
        </div>

        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-full border border-gray-300 bg-white px-4 py-2 text-sm hover:bg-gray-50"
          >
            Annuler
          </button>
          <button
            disabled={loading}
            className="rounded-full bg-blue-600 px-5 py-2 text-sm font-medium text-white shadow-sm hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Création…" : "Ajouter la dépense"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
