"use client";
import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import Modal from "../modal";

export default function CreateInvoiceButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg"
      >
        + Nouvelle facture
      </button>
      <CreateInvoiceModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function CreateInvoiceModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [form, setForm] = useState({
    number: "",
    client: "",
    amountHT: "",
    tvaRate: "20",
    issuedAt: new Date().toISOString().slice(0, 10),
  });
  const amountTTC = useMemo(() => {
    const ht = Number(form.amountHT || 0);
    const tva = Number(form.tvaRate || 0);
    return ht + (ht * tva) / 100;
  }, [form.amountHT, form.tvaRate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      number: form.number,
      client: form.client,
      amountHT: Number(form.amountHT || 0),
      tvaRate: Number(form.tvaRate || 0),
      amountTTC,
      status: "PENDING",
      issuedAt: new Date(form.issuedAt).toISOString(),
    };
    const r = await fetch("/api/app/invoices", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!r.ok) {
      alert("Échec création facture");
      return;
    }
    onClose();
    router.refresh();
  }

  return (
    <Modal open={open} onClose={onClose} title="Créer une facture">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="N° de facture">
            <input value={form.number} onChange={e=>setForm(f=>({...f, number:e.target.value}))}
              className="input" placeholder="F-2025-001" required />
          </Field>
          <Field label="Client">
            <input value={form.client} onChange={e=>setForm(f=>({...f, client:e.target.value}))}
              className="input" placeholder="Client SA" required />
          </Field>
          <Field label="Montant HT (€)">
            <input type="number" step="0.01" value={form.amountHT}
              onChange={e=>setForm(f=>({...f, amountHT:e.target.value}))}
              className="input" placeholder="1000.00" required />
          </Field>
          <Field label="TVA (%)">
            <input type="number" step="0.01" value={form.tvaRate}
              onChange={e=>setForm(f=>({...f, tvaRate:e.target.value}))}
              className="input" placeholder="20" />
          </Field>
          <Field label="Date d'émission">
            <input type="date" value={form.issuedAt}
              onChange={e=>setForm(f=>({...f, issuedAt:e.target.value}))}
              className="input" />
          </Field>
          <Field label="Montant TTC (auto)">
            <input value={amountTTC.toFixed(2)} readOnly className="input bg-gray-50" />
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Annuler</button>
          <button type="submit" className="btn-primary">Créer</button>
        </div>
      </form>
    </Modal>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="text-sm grid gap-1">
      <span className="text-gray-600">{label}</span>
      {children}
    </label>
  );
}

// Tailwind helpers
// .input, .btn-primary, .btn-secondary
declare global { namespace JSX { interface IntrinsicElements { } } }