
"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Modal from "../modal";

export default function CreateExpenseButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="bg-blue-600 hover:bg-blue-700 text-white text-sm px-4 py-2 rounded-lg"
      >
        + Nouvelle dépense
      </button>
      <CreateExpenseModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function CreateExpenseModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [form, setForm] = useState({
    label: "",
    category: "Général",
    amount: "",
    tvaRate: "",
    date: new Date().toISOString().slice(0, 10),
    receiptUrl: "",
  });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const payload = {
      label: form.label,
      category: form.category,
      amount: Number(form.amount || 0),
      tvaRate: form.tvaRate === "" ? null : Number(form.tvaRate),
      date: new Date(form.date).toISOString(),
      receiptUrl: form.receiptUrl || null,
    };
    const r = await fetch("/api/app/expenses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!r.ok) { alert("Échec création dépense"); return; }
    onClose();
    router.refresh();
  }

  return (
    <Modal open={open} onClose={onClose} title="Ajouter une dépense">
      <form onSubmit={submit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Libellé">
            <input className="input" value={form.label}
              onChange={e=>setForm(f=>({...f, label:e.target.value}))} required />
          </Field>
          <Field label="Catégorie">
            <select className="input" value={form.category}
              onChange={e=>setForm(f=>({...f, category:e.target.value}))}>
              <option>Général</option>
              <option>Fournitures</option>
              <option>Transport</option>
              <option>Logiciels</option>
              <option>Marketing</option>
            </select>
          </Field>
          <Field label="Montant (€)">
            <input type="number" step="0.01" className="input" value={form.amount}
              onChange={e=>setForm(f=>({...f, amount:e.target.value}))} required />
          </Field>
          <Field label="TVA (%)">
            <input type="number" step="0.01" className="input" value={form.tvaRate}
              onChange={e=>setForm(f=>({...f, tvaRate:e.target.value}))} placeholder="ex: 20" />
          </Field>
          <Field label="Date">
            <input type="date" className="input" value={form.date}
              onChange={e=>setForm(f=>({...f, date:e.target.value}))} />
          </Field>
          <Field label="Justificatif (URL)">
            <input className="input" value={form.receiptUrl}
              onChange={e=>setForm(f=>({...f, receiptUrl:e.target.value}))} placeholder="https://..." />
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary">Annuler</button>
          <button type="submit" className="btn-primary">Ajouter</button>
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
