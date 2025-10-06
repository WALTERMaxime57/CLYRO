"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const cls = {
  input: "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500",
  label: "text-xs text-gray-600",
  btnP: "rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-60",
  btnS: "rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60",
};

export default function CreateExpenseButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
        + Nouvelle dépense
      </button>
      <CreateExpenseModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function CreateExpenseModal({ open, onClose, apiBase = "/api/core" }: { open: boolean; onClose: () => void; apiBase?: string; }) {
  const router = useRouter();
  const [f, setF] = useState({ label: "", category: "Général", amount: "", tvaRate: "", date: new Date().toISOString().slice(0,10), receiptUrl: "" });
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true); setErr(null);
    try {
      const payload = {
        label: f.label.trim(),
        category: f.category,
        amount: Number(f.amount || 0),
        tvaRate: f.tvaRate === "" ? null : Number(f.tvaRate),
        date: f.date,
        receiptUrl: f.receiptUrl || null,
      };
      const r = await fetch(`${apiBase}/expenses`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (r.status === 401) { alert("Session expirée. Merci de vous reconnecter."); location.href="/signin"; return; }
      if (!r.ok) throw new Error(await r.text());
      // const data = await r.json(); console.log("created expense:", data);
      onClose(); router.refresh();
    } catch (e: any) { setErr(e?.message ?? "Création impossible."); }
    finally { setSaving(false); }
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-[min(700px,92vw)] rounded-2xl border bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="font-semibold">Ajouter une dépense</div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700" aria-label="Fermer">✕</button>
        </div>
        <form onSubmit={submit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Libellé"><input className={cls.input} value={f.label} onChange={e=>setF(s=>({...s,label:e.target.value}))} required/></Field>
            <Field label="Catégorie">
              <select className={cls.input} value={f.category} onChange={e=>setF(s=>({...s,category:e.target.value}))}>
                <option>Général</option><option>Fournitures</option><option>Transport</option><option>Logiciels</option><option>Marketing</option>
              </select>
            </Field>
            <Field label="Montant (€)"><input type="number" step="0.01" min="0" className={cls.input} value={f.amount} onChange={e=>setF(s=>({...s,amount:e.target.value}))} required/></Field>
            <Field label="TVA (%)"><input type="number" step="0.01" min="0" className={cls.input} value={f.tvaRate} onChange={e=>setF(s=>({...s,tvaRate:e.target.value}))} placeholder="ex: 20"/></Field>
            <Field label="Date"><input type="date" className={cls.input} value={f.date} onChange={e=>setF(s=>({...s,date:e.target.value}))}/></Field>
            <Field label="Justificatif (URL)"><input className={cls.input} value={f.receiptUrl} onChange={e=>setF(s=>({...s,receiptUrl:e.target.value}))} placeholder="https://… (optionnel)"/></Field>
          </div>
          {err && <div className="text-sm text-rose-600">{err}</div>}
          <div className="flex justify-end gap-2">
            <button type="button" className={cls.btnS} onClick={onClose} disabled={saving}>Annuler</button>
            <button type="submit" className={cls.btnP} disabled={saving}>{saving ? "Ajout…" : "Ajouter"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="grid gap-1 text-sm"><span className={cls.label}>{label}</span>{children}</label>;
}