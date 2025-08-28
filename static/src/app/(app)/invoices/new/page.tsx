"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "../../../components/modal";
import InputFloat from "../../../components/ui/inputfloat";


function apiBase() {
  return process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
}
const eur = (n: number) =>
  new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" }).format(n || 0);

export default function NewInvoiceModal() {
  const today = new Date().toISOString().slice(0, 10);
  const [f, setF] = useState({ number: "", client: "", amountHT: "", tvaRate: "20", issuedAt: today });
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<{ [k: string]: string }>({});
  const [apiError, setApiError] = useState<string | null>(null);

  const amountTTC = useMemo(() => {
    const ht = parseFloat(f.amountHT || "0");
    const tva = parseFloat(f.tvaRate || "0");
    return Math.round(ht * (1 + tva / 100) * 100) / 100;
  }, [f.amountHT, f.tvaRate]);

  function validate() {
    const e: typeof errors = {};
    if (!f.number.trim()) e.number = "Numéro requis";
    if (!f.client.trim()) e.client = "Client requis";
    const ht = Number(f.amountHT);
    if (!(ht > 0)) e.amountHT = "Montant HT invalide";
    const tva = Number(f.tvaRate);
    if (tva < 0 || tva > 100) e.tvaRate = "TVA entre 0 et 100";
    if (!f.issuedAt) e.issuedAt = "Date requise";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    setApiError(null);
    try {
      const res = await fetch(`${apiBase()}/invoices`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number: f.number.trim(),
          client: f.client.trim(),
          amountHT: Number(f.amountHT),
          tvaRate: Number(f.tvaRate),
          issuedAt: f.issuedAt,
        }),
      });
      if (!res.ok) throw new Error(await res.text());
      router.push("/invoices");
      router.refresh();
    } catch (err: any) {
      setApiError(err.message ?? "Erreur inconnue");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Modal title="Nouvelle facture">
      {apiError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {apiError}
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <InputFloat
          label="Numéro de facture"
          value={f.number}
          onChange={(e) => setF({ ...f, number: e.target.value })}
          error={errors.number}
        />
        <InputFloat
          label="Client"
          value={f.client}
          onChange={(e) => setF({ ...f, client: e.target.value })}
          error={errors.client}
        />
        <div className="grid grid-cols-2 gap-4">
          <InputFloat
            label="Montant HT (€)"
            type="number"
            inputMode="decimal"
            value={f.amountHT}
            onChange={(e) => setF({ ...f, amountHT: e.target.value })}
            error={errors.amountHT}
          />
          <InputFloat
            label="TVA (%)"
            type="number"
            inputMode="decimal"
            value={f.tvaRate}
            onChange={(e) => setF({ ...f, tvaRate: e.target.value })}
            error={errors.tvaRate}
          />
          <InputFloat
            label="Date d’émission"
            type="date"
            value={f.issuedAt}
            onChange={(e) => setF({ ...f, issuedAt: e.target.value })}
            error={errors.issuedAt}
        />
        </div>

        <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-700">
          Aperçu TTC : <span className="font-semibold">{eur(amountTTC)}</span>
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
            {loading ? "Création…" : "Créer la facture"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
