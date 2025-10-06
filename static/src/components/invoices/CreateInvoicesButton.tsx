"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";

const cls = {
  input: "w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500",
  label: "text-xs text-gray-600",
  btnP: "rounded-lg bg-blue-600 text-white px-4 py-2 text-sm font-medium hover:bg-blue-700 disabled:opacity-60",
  btnS: "rounded-lg border px-4 py-2 text-sm font-medium hover:bg-gray-50 disabled:opacity-60",
};

export default function CreateInvoicesButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button onClick={() => setOpen(true)} className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
        + Nouvelle facture
      </button>
      <CreateInvoiceModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function CreateInvoiceModal({ open, onClose, apiBase="/api/core" }: { open: boolean; onClose: () => void; apiBase?: string; }) {
  const router = useRouter();
  const [f, setF] = useState({ number:"", client:"", amountHT:"", tvaRate:"20", issuedAt:new Date().toISOString().slice(0,10), status:"PENDING" });
  const [saving, setSaving] = useState(false);
  const [dup, setDup] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);

  const amounts = useMemo(() => {
    const ht = Number(f.amountHT || 0), tva = Number(f.tvaRate || 0);
    const ttc = Math.round(ht * (1 + tva/100) * 100) / 100;
    return { ht, tva, ttc };
  }, [f.amountHT, f.tvaRate]);

  async function checkNum() {
    if (!f.number) return;
    try {
      const r = await fetch(`${apiBase}/invoices?q=${encodeURIComponent(f.number)}&limit=5`, { credentials: "include" });
      const j = r.ok ? await r.json() : null;
      const items = Array.isArray(j) ? j : j?.items ?? [];
      const found = items?.some((it: any) => it.number === f.number);
      setDup(found ? `Le numéro ${f.number} est déjà utilisé.` : null);
    } catch {}
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true); setErr(null);
    try {
      const payload = {
        number: f.number.trim(),
        client: f.client.trim(),
        amountHT: Number(f.amountHT || 0),
        tvaRate: Number(f.tvaRate || 0),
        issuedAt: f.issuedAt,
        status: f.status,
      };
      const r = await fetch(`${apiBase}/invoices`, {
        method: "POST",
        headers: { "content-type": "application/json", accept: "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (r.status === 401) { alert("Session expirée. Merci de vous reconnecter."); location.href="/signin"; return; }
      if (!r.ok) throw new Error(await r.text());
      onClose(); router.refresh();
    } catch (e:any) { setErr(e?.message ?? "Création impossible."); }
    finally { setSaving(false); }
  }

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 grid place-items-center">
      <div className="absolute inset-0 bg-black/30 backdrop-blur-sm" onClick={onClose}/>
      <div className="relative w-[min(720px,92vw)] rounded-2xl border bg-white p-5 shadow-xl">
        <div className="flex items-center justify-between border-b pb-3">
          <div className="font-semibold">Créer une facture</div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700" aria-label="Fermer">✕</button>
        </div>

        <form onSubmit={submit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <Field label="Numéro">
              <input className={cls.input} value={f.number} onChange={e=>setF(s=>({...s,number:e.target.value}))} onBlur={checkNum} required aria-invalid={Boolean(dup)}/>
              {dup && <div className="mt-1 text-xs text-rose-600">{dup}</div>}
            </Field>
            <Field label="Client"><input className={cls.input} value={f.client} onChange={e=>setF(s=>({...s,client:e.target.value}))} required/></Field>
            <Field label="Montant HT (€)"><input type="number" step="0.01" min="0" className={cls.input} value={f.amountHT} onChange={e=>setF(s=>({...s,amountHT:e.target.value}))} required/></Field>
            <Field label="TVA (%)"><input type="number" step="0.01" min="0" className={cls.input} value={f.tvaRate} onChange={e=>setF(s=>({...s,tvaRate:e.target.value}))}/></Field>
            <Field label="Date d’émission"><input type="date" className={cls.input} value={f.issuedAt} onChange={e=>setF(s=>({...s,issuedAt:e.target.value}))}/></Field>
            <Field label="Statut">
              <select className={cls.input} value={f.status} onChange={e=>setF(s=>({...s,status:e.target.value}))}>
                <option value="DRAFT">Brouillon</option><option value="PENDING">En attente</option><option value="PAID">Payée</option><option value="OVERDUE">En retard</option><option value="CANCELED">Annulée</option>
              </select>
            </Field>
          </div>

          <div className="text-sm text-gray-600">
            TTC estimé : <span className="font-medium">
              {Intl.NumberFormat("fr-FR",{style:"currency",currency:"EUR"}).format(amounts.ttc)}
            </span> (HT {amounts.ht.toFixed(2)} € + TVA {amounts.tva}%)
          </div>

          {err && <div className="text-sm text-rose-600">{err}</div>}

          <div className="flex justify-end gap-2">
            <button type="button" className={cls.btnS} onClick={onClose} disabled={saving}>Annuler</button>
            <button type="submit" className={cls.btnP} disabled={Boolean(dup) || saving}>{saving ? "Création…" : "Créer"}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="grid gap-1 text-sm"><span className={cls.label}>{label}</span>{children}</label>;
}