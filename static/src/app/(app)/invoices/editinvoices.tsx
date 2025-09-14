"use client";

import { useMemo, useState } from "react";
import Modal from "../../../components/modal";
import InputFloat from "../../../components/ui/inputfloat";

export default function EditInvoiceModal({
  invoice,
  apiBase,
  onClose,
  onSaved,
}: {
  invoice: {
    id: string;
    number: string;
    client: string;
    amountHT: number;
    tvaRate: number;
    issuedAt?: string;
    status: string;
  };
  apiBase: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState({
    number: invoice.number,
    client: invoice.client,
    amountHT: String(invoice.amountHT ?? 0),
    tvaRate: String(invoice.tvaRate ?? 20),
    issuedAt: invoice.issuedAt ? invoice.issuedAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
    status: invoice.status || "PENDING",
  });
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
      const res = await fetch(`${apiBase}/invoices/${invoice.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number: f.number.trim(),
          client: f.client.trim(),
          amountHT: Number(f.amountHT),
          tvaRate: Number(f.tvaRate),
          issuedAt: f.issuedAt,
          status: f.status,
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
    <Modal title="Modifier la facture">
      {apiError && (
        <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {apiError}
        </div>
      )}
      <form onSubmit={submit} className="space-y-4">
        <InputFloat label="Numéro de facture" value={f.number} onChange={(e)=>setF({...f, number: e.target.value})} error={errors.number} />
        <InputFloat label="Client" value={f.client} onChange={(e)=>setF({...f, client: e.target.value})} error={errors.client} />
        <div className="grid grid-cols-2 gap-4">
          <InputFloat label="Montant HT (€)" type="number" inputMode="decimal" value={f.amountHT} onChange={(e)=>setF({...f, amountHT: e.target.value})} error={errors.amountHT} />
          <InputFloat label="TVA (%)" type="number" inputMode="decimal" value={f.tvaRate} onChange={(e)=>setF({...f, tvaRate: e.target.value})} error={errors.tvaRate} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <InputFloat label="Date d’émission" type="date" value={f.issuedAt} onChange={(e)=>setF({...f, issuedAt: e.target.value})} error={errors.issuedAt} />
          <div>
            <label className="block text-sm text-gray-600 mb-1">Statut</label>
            <select
              value={f.status}
              onChange={(e)=>setF({...f, status: e.target.value})}
              className="block w-full rounded-xl border border-gray-300 px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-200 focus:border-blue-400"
            >
              <option value="DRAFT">Brouillon</option>
              <option value="PENDING">En attente</option>
              <option value="PAID">Payée</option>
              <option value="OVERDUE">En retard</option>
            </select>
          </div>
        </div>

        <div className="rounded-xl bg-gray-50 px-4 py-3 text-sm text-gray-700">
          Aperçu TTC : <span className="font-semibold">{new Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(amountTTC)}</span>
        </div>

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
